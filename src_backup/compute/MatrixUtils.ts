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

// Create a new zeroed matrix
export function zeros(rows: number, cols: number): Matrix {
    return { data: new Float32Array(rows * cols), rows, cols };
}

// Matrix Multiplication: C = A * B
export function matmul(A: Matrix, B: Matrix): Matrix {
    if (A.cols !== B.rows) throw new Error(`Shape mismatch: ${A.cols} != ${B.rows}`);
    const C = zeros(A.rows, B.cols);

    for (let i = 0; i < A.rows; i++) {
        for (let j = 0; j < B.cols; j++) {
            let sum = 0;
            for (let k = 0; k < A.cols; k++) {
                sum += A.data[i * A.cols + k] * B.data[k * B.cols + j];
            }
            C.data[i * C.cols + j] = sum;
        }
    }
    return C;
}

// Softmax along the last dimension (rows)
export function softmaxRow(A: Matrix): Matrix {
    const result = zeros(A.rows, A.cols);
    for (let i = 0; i < A.rows; i++) {
        // 1. Find max for stability
        let maxVal = -Infinity;
        for (let j = 0; j < A.cols; j++) {
            const val = A.data[i * A.cols + j];
            if (val > maxVal) maxVal = val;
        }

        // 2. Exponentiate and sum
        let sum = 0;
        for (let j = 0; j < A.cols; j++) {
            const exp = Math.exp(A.data[i * A.cols + j] - maxVal);
            result.data[i * A.cols + j] = exp;
            sum += exp;
        }

        // 3. Normalize
        for (let j = 0; j < A.cols; j++) {
            result.data[i * A.cols + j] /= sum;
        }
    }
    return result;
}