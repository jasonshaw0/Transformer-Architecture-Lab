
export interface GPTConfig {
    n: number;          // Sequence length
    d_k: number;        // Head dimension
    h: number;          // Number of heads
    d_model: number;    // Model dimension (h * d_k)
    L: number;          // Number of layers
    V: number;          // Vocabulary size
    T: number;          // Temperature

    // Toggles
    isRoPE: boolean;
    isFFN: boolean;
}

// Re-export Matrix definition from MatrixUtils for convenience if needed, 
// or define generic Tensor interfaces here.
import type { Matrix } from './MatrixUtils';

export interface TokenState {
    id: number;
    token: string; // "the", "cat", etc.
}

export interface LayerState {
    // Inputs/Outputs
    input: Matrix;      // Input to the layer (after prev layer or embedding)
    ln1_out: Matrix;    // After first LayerNorm

    // Attention internals
    q: Matrix[];        // Per-head Query [n x d_k]
    k: Matrix[];        // Per-head Key
    v: Matrix[];        // Per-head Value
    scores: Matrix[];   // Per-head Scores [n x n] (Masked)
    raw_scores: Matrix[]; // Per-head Scores [n x n] (Unmasked)
    weights: Matrix[];  // Per-head Attention Weights [n x n] (softmaxed)
    mixed: Matrix[];    // Per-head Mixed Values [n x d_k]

    // Projections
    concat_heads: Matrix; // [n x d_model]
    proj_out: Matrix;     // [n x d_model] (after W_o)

    // Residuals
    resid_mid: Matrix; // Input + Attention Output

    // FFN (Optional)
    ln2_out?: Matrix;
    ffn_out?: Matrix;

    resid_final: Matrix; // Output of layer
}

export interface ModelParams {
    // Embeddings
    E: Matrix; // [V x d_model]
    P: Matrix; // [n x d_model] (Positional)

    // Weights per layer
    layers: {
        ln1: { gamma: Float32Array; beta: Float32Array };
        ln2?: { gamma: Float32Array; beta: Float32Array }; // For FFN

        W_Q: Matrix; // [d_model x d_model] (conceptually h * [d_model x d_k])
        W_K: Matrix;
        W_V: Matrix;
        W_O: Matrix;

        // FFN
        W_1?: Matrix; // [d_model x 4*d_model]
        W_2?: Matrix; // [4*d_model x d_model]
    }[];

    // Final Norm
    ln_final: { gamma: Float32Array; beta: Float32Array };

    // Unembedding
    W_U: Matrix; // [d_model x V]
}

export interface SimulationState {
    config: GPTConfig;
    inputTokens: TokenState[];
    params: ModelParams;

    // Computed State
    embeddings: Matrix;      // [n x d_model] (after lookup + pos)
    layers: LayerState[];
    final_norm: Matrix;
    logits: Matrix;          // [n x V]
    probs: Matrix;           // [n x V]
}
