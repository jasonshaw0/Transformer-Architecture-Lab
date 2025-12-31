import type { GPTConfig, ModelParams, SimulationState, TokenState, LayerState } from './types';
import { zeros, matmul, matmulT, add, scale, layerNorm, softmaxRow, gelu } from './MatrixUtils';
import type { Matrix } from './MatrixUtils';

export class GPTModel {
    constructor() { }

    // Helper to extract a single row as a Matrix (1 x Cols)
    private getRow(M: Matrix, rowIndex: number): Matrix {
        const start = rowIndex * M.cols;
        const end = start + M.cols;
        const slice = M.data.subarray(start, end);
        return { data: slice, rows: 1, cols: M.cols };
    }

    // Helper to slice a matrix into heads [n, d_model] -> h * [n, d_k]
    private splitHeads(X: Matrix, h: number, d_k: number): Matrix[] {
        // X is [n x (h*d_k)]
        // We want h matrices of [n x d_k]
        const heads: Matrix[] = [];
        const n = X.rows;

        for (let i = 0; i < h; i++) {
            const headMat = zeros(n, d_k);
            for (let r = 0; r < n; r++) {
                // Copy d_k elements from the correct offset
                // Source row r starts at r * d_model
                // Head i offset is i * d_k
                const srcStart = r * X.cols + (i * d_k);
                const destStart = r * d_k;
                headMat.data.set(X.data.subarray(srcStart, srcStart + d_k), destStart);
            }
            heads.push(headMat);
        }
        return heads;
    }

    // Helper to concat heads [h * [n, d_k]] -> [n, d_model]
    private concatHeads(heads: Matrix[]): Matrix {
        if (heads.length === 0) return zeros(0, 0);
        const n = heads[0].rows;
        const d_k = heads[0].cols;
        const h = heads.length;
        const d_model = h * d_k;

        const out = zeros(n, d_model);

        for (let r = 0; r < n; r++) {
            let colOffset = 0;
            for (let i = 0; i < h; i++) {
                // Copy row r of head i
                const headRowStart = r * d_k;
                const destRowStart = r * d_model + colOffset;
                out.data.set(heads[i].data.subarray(headRowStart, headRowStart + d_k), destRowStart);
                colOffset += d_k;
            }
        }
        return out;
    }

    // Apply Rotary Positional Embeddings in-place (or return new)
    private applyRoPE(Q_heads: Matrix[], K_heads: Matrix[], config: GPTConfig) {
        // Standard RoPE rotation on pairs of dimensions
        // theta_i = 10000^(-2(i-1)/d) ? usually i scales from 0 to d/2
        // We apply to each head independently.
        const { d_k, n } = config;

        const computeTheta = (pos: number, dimIdx: number) => {
            // dimIdx is 0, 1, 2... d_k/2
            const theta = Math.pow(10000, -2 * dimIdx / d_k);
            return pos * theta;
        };

        const rotate = (M: Matrix, pos: number) => {
            // M is [1 x d_k] row
            // We verify d_k is even
            for (let i = 0; i < d_k; i += 2) {
                const x = M.data[pos * d_k + i];
                const y = M.data[pos * d_k + i + 1];
                const angle = computeTheta(pos, i / 2);
                const cos = Math.cos(angle);
                const sin = Math.sin(angle);

                M.data[pos * d_k + i] = x * cos - y * sin;
                M.data[pos * d_k + i + 1] = x * sin + y * cos;
            }
        };

        // Deep copy not strictly needed if we are okay mutating the inputs (which are fresh from splitHeads)
        // But let's allow mutation for efficiency here since splitHeads created new buffers.

        for (let headIdx = 0; headIdx < Q_heads.length; headIdx++) {
            const Q = Q_heads[headIdx];
            const K = K_heads[headIdx];

            for (let pos = 0; pos < n; pos++) {
                rotate(Q, pos);
                rotate(K, pos);
            }
        }

        return { Q_rot: Q_heads, K_rot: K_heads };
    }

    forward(inputTokens: TokenState[], params: ModelParams, config: GPTConfig): SimulationState {
        const { n, d_model, h, d_k, L, T, isRoPE, isFFN } = config;

        // 1. Embeddings
        // X_token = E[t]
        const embeddings = zeros(n, d_model);
        for (let i = 0; i < n; i++) {
            const t_id = inputTokens[i].id;
            // Copy row t_id from E
            const row = this.getRow(params.E, t_id);
            embeddings.data.set(row.data, i * d_model);
        }

        let x = embeddings; // Current residual stream state

        // Add Positional Embeddings if NOT RoPE
        if (!isRoPE) {
            // X = X + P
            // P should correspond to positions 0..n-1
            // We assume P has enough rows
            const P_slice = zeros(n, d_model);
            P_slice.data.set(params.P.data.subarray(0, n * d_model));
            x = add(x, P_slice);
        }

        const layerStates: LayerState[] = [];

        for (let i = 0; i < L; i++) {
            const layerParams = params.layers[i];
            const input = x; // Capture input for viz

            // LN 1
            const ln1_out = layerNorm(x, layerParams.ln1.gamma, layerParams.ln1.beta);

            // Projections
            // QKV = LN1 * W (We have stored W_Q, W_K, W_V separately)
            const Q_full = matmul(ln1_out, layerParams.W_Q);
            const K_full = matmul(ln1_out, layerParams.W_K);
            const V_full = matmul(ln1_out, layerParams.W_V);

            // Split Heads
            let q_heads = this.splitHeads(Q_full, h, d_k);
            let k_heads = this.splitHeads(K_full, h, d_k);
            const v_heads = this.splitHeads(V_full, h, d_k);

            // RoPE (if enabled)
            if (isRoPE) {
                this.applyRoPE(q_heads, k_heads, config);
            }

            const scores: Matrix[] = [];
            const raw_scores: Matrix[] = []; // New
            const weights: Matrix[] = [];
            const mixed: Matrix[] = [];

            // Attention
            for (let head = 0; head < h; head++) {
                const Q = q_heads[head];
                const K = k_heads[head];
                const V = v_heads[head];

                // Scores = Q * K^T / sqrt(d_k)
                let S = matmulT(Q, K);
                S = scale(S, 1.0 / Math.sqrt(d_k));

                // Capture raw scores
                const rawS = { ...S, data: new Float32Array(S.data) };

                // Causal Mask
                // -inf where j > i
                for (let r = 0; r < n; r++) {
                    for (let c = 0; c < n; c++) {
                        if (c > r) {
                            S.data[r * n + c] = -1e9; // -infinity approximation
                        }
                    }
                }
                scores.push(S); // Masked
                raw_scores.push(rawS); // Unmasked

                // Softmax
                const A = softmaxRow(S);
                weights.push(A);

                // Output = A * V
                const Z = matmul(A, V);
                mixed.push(Z);
            }

            // Concat Heads
            const concat = this.concatHeads(mixed);

            // Output Projection
            const proj_out = matmul(concat, layerParams.W_O);

            // Residual 1
            const resid_mid = add(input, proj_out);

            let resid_final = resid_mid;
            let ln2_out = undefined;
            let ffn_out = undefined;

            // FFN (Optional)
            if (isFFN && layerParams.W_1 && layerParams.W_2 && layerParams.ln2) {
                ln2_out = layerNorm(resid_mid, layerParams.ln2.gamma, layerParams.ln2.beta);
                // Grid: up projection -> gelu -> down projection
                const hidden = matmul(ln2_out, layerParams.W_1);
                const activated = gelu(hidden);
                ffn_out = matmul(activated, layerParams.W_2);

                resid_final = add(resid_mid, ffn_out);
            }

            layerStates.push({
                input,
                ln1_out,
                q: q_heads,
                k: k_heads,
                v: v_heads,
                scores,
                raw_scores,
                weights,
                mixed,
                concat_heads: concat,
                proj_out,
                resid_mid,
                ln2_out,
                ffn_out,
                resid_final
            });

            x = resid_final; // Setup for next layer
        }

        // Final Stage
        const final_norm = layerNorm(x, params.ln_final.gamma, params.ln_final.beta);

        // Unembedding
        const logits = matmul(final_norm, params.W_U); // [n x V]

        // Temp Softmax
        // P = softmax(logits / T)
        const scaledLogits = scale(logits, 1.0 / T);
        const probs = softmaxRow(scaledLogits);

        return {
            config,
            inputTokens,
            params,
            embeddings,
            layers: layerStates,
            final_norm,
            logits,
            probs
        };
    }
}
