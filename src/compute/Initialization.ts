import type { GPTConfig, ModelParams } from './types';
import { zeros } from './MatrixUtils';

// Simple LCG for deterministic randomness
class Random {
    private seed: number;
    constructor(seed: number) {
        this.seed = seed;
    }

    next(): number {
        this.seed = (this.seed * 1664525 + 1013904223) % 4294967296;
        return this.seed / 4294967296;
    }

    // Normal distribution using Box-Muller
    randn(): number {
        let u = 0, v = 0;
        while (u === 0) u = this.next();
        while (v === 0) v = this.next();
        return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
    }
}

export function initParams(config: GPTConfig, seed = 42): ModelParams {
    const rng = new Random(seed);
    const { d_model, V, n, L } = config;

    // Helper to create random matrix
    // standard deviation scaling is important for attention visualization
    const randMat = (rows: number, cols: number, scale = 0.02) => {
        const m = zeros(rows, cols);
        for (let i = 0; i < m.data.length; i++) {
            m.data[i] = rng.randn() * scale;
        }
        return m;
    };

    const onesVec = (size: number) => {
        const v = new Float32Array(size);
        v.fill(1.0);
        return v;
    };

    const zeroVec = (size: number) => {
        return new Float32Array(size); // zeroes by default
    };

    // Initialize Embeddings
    const E = randMat(V, d_model, 0.1); // Slightly higher var for embeddings
    const P = randMat(n, d_model, 0.1);

    const layers = [];
    for (let i = 0; i < L; i++) {
        // Attention Weights
        // Xavier/He-ish initialization adjusted for nice visuals (not too sharp, not too flat)
        const scaleAttn = 1.0 / Math.sqrt(d_model);

        // Q, K, V, O
        // Note: We store Q, K, V as [d_model, d_model] block matrices for simplicity 
        // (conceptually they are h * [d_model, d_k] concatenated)
        const W_Q = randMat(d_model, d_model, scaleAttn);
        const W_K = randMat(d_model, d_model, scaleAttn);
        const W_V = randMat(d_model, d_model, scaleAttn);
        const W_O = randMat(d_model, d_model, scaleAttn);

        // FFN Weights (expand to 4*d_model)
        // Usually initialized slightly smaller to keep signal stable
        const W_1 = randMat(d_model, 4 * d_model, scaleAttn);
        const W_2 = randMat(4 * d_model, d_model, scaleAttn);

        layers.push({
            ln1: { gamma: onesVec(d_model), beta: zeroVec(d_model) },
            ln2: { gamma: onesVec(d_model), beta: zeroVec(d_model) },
            W_Q, W_K, W_V, W_O,
            W_1, W_2
        });
    }

    const ln_final = { gamma: onesVec(d_model), beta: zeroVec(d_model) };
    const W_U = randMat(d_model, V, 0.1);

    return {
        E, P,
        layers,
        ln_final,
        W_U
    };
}
