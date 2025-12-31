/**
 * Minimal Linear Algebra for Transformer Lab
 * Operates on flat Float32Arrays to keep memory low and speed high.
 */

// A Matrix is just a view over a flat array
export type Matrix = {
    data: Float32Array;
    rows: number;
    cols: number;
};

export function zeros(rows: number, cols: number): Matrix {
    return { data: new Float32Array(rows * cols), rows, cols };
}

export function fromArray(data: number[] | Float32Array, rows: number, cols: number): Matrix {
    if (data.length !== rows * cols) throw new Error(`Data length ${data.length} does not match shape ${rows}x${cols}`);
    return { data: data instanceof Float32Array ? data : new Float32Array(data), rows, cols };
}

// C = A * B
export function matmul(A: Matrix, B: Matrix): Matrix {
    if (A.cols !== B.rows) throw new Error(`Shape mismatch: ${A.cols} != ${B.rows}`);
    const C = zeros(A.rows, B.cols);

    for (let i = 0; i < A.rows; i++) {
        for (let j = 0; j < B.cols; j++) {
            let sum = 0;
            // Optimization: iterate linearly if possible, but standard loop is fine for small dims
            for (let k = 0; k < A.cols; k++) {
                sum += A.data[i * A.cols + k] * B.data[k * B.cols + j];
            }
            C.data[i * C.cols + j] = sum;
        }
    }
    return C;
}

// C = A * B^T
export function matmulT(A: Matrix, B: Matrix): Matrix {
    // A: [N x D], B: [M x D] -> C: [N x M]
    if (A.cols !== B.cols) throw new Error(`Shape mismatch for MatMulT: ${A.cols} != ${B.cols}`);
    const C = zeros(A.rows, B.rows);

    for (let i = 0; i < A.rows; i++) {
        for (let j = 0; j < B.rows; j++) {
            let sum = 0;
            for (let k = 0; k < A.cols; k++) {
                sum += A.data[i * A.cols + k] * B.data[j * B.cols + k]; // Note B indexing
            }
            C.data[i * C.cols + j] = sum;
        }
    }
    return C;
}

// C = A + B
export function add(A: Matrix, B: Matrix): Matrix {
    if (A.rows !== B.rows || A.cols !== B.cols) throw new Error("Shape mismatch for add");
    const C = zeros(A.rows, A.cols);
    for (let i = 0; i < C.data.length; i++) {
        C.data[i] = A.data[i] + B.data[i];
    }
    return C;
}

// Scalar multiply
export function scale(A: Matrix, s: number): Matrix {
    const C = zeros(A.rows, A.cols);
    for (let i = 0; i < C.data.length; i++) {
        C.data[i] = A.data[i] * s;
    }
    return C;
}

export function layerNorm(x: Matrix, gamma: Float32Array, beta: Float32Array): Matrix {
    const out = zeros(x.rows, x.cols);
    const eps = 1e-5;

    for (let i = 0; i < x.rows; i++) {
        // Calculate mean and var for the row
        let mean = 0;
        let sumSq = 0;
        const offset = i * x.cols;

        for (let j = 0; j < x.cols; j++) {
            mean += x.data[offset + j];
        }
        mean /= x.cols;

        for (let j = 0; j < x.cols; j++) {
            const diff = x.data[offset + j] - mean;
            sumSq += diff * diff;
        }
        const variance = sumSq / x.cols;
        const std = Math.sqrt(variance + eps);

        // Normalize and apply gamma/beta
        for (let j = 0; j < x.cols; j++) {
            const normalized = (x.data[offset + j] - mean) / std;
            out.data[offset + j] = normalized * gamma[j] + beta[j];
        }
    }
    return out;
}

export function softmaxRow(A: Matrix): Matrix {
    const result = zeros(A.rows, A.cols);
    for (let i = 0; i < A.rows; i++) {
        const offset = i * A.cols;
        let maxVal = -Infinity;

        for (let j = 0; j < A.cols; j++) {
            const val = A.data[offset + j];
            if (val > maxVal) maxVal = val;
        }

        let sum = 0;
        for (let j = 0; j < A.cols; j++) {
            const exp = Math.exp(A.data[offset + j] - maxVal); // Stability shift
            result.data[offset + j] = exp;
            sum += exp;
        }

        for (let j = 0; j < A.cols; j++) {
            result.data[offset + j] /= sum;
        }
    }
    return result;
}

export function gelu(x: Matrix): Matrix {
    const out = zeros(x.rows, x.cols);
    // Approximation: 0.5 * x * (1 + tanh(sqrt(2/pi) * (x + 0.044715 * x^3)))
    const COEF = Math.sqrt(2 / Math.PI);
    for (let i = 0; i < x.data.length; i++) {
        const val = x.data[i];
        out.data[i] = 0.5 * val * (1 + Math.tanh(COEF * (val + 0.044715 * val * val * val)));
    }
    return out;
}