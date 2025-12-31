# The Illustrated Transformer

**Author**: Jay Alammar
**Date**: 2018 (Updated 2025)
**Link**: [jalammar.github.io/illustrated-transformer](http://jalammar.github.io/illustrated-transformer/)

## Key Concepts & Visuals

This resource is a highly visual explanation of the Transformer architecture. It's less mathematical than the original paper and focuses on data flow and tensor shapes.

### High-Level Flow

- **Black Box View**: Input sentence -> Transformer -> Output sentence.
- **Encoder-Decoder**:
  - Encoders stack on top of each other (default 6).
  - Decoders stack on top of each other (default 6).
- **Sub-layers**:
  - Encoder: Self-Attention -> Feed Forward.
  - Decoder: Self-Attention -> Encoder-Decoder Attention -> Feed Forward.

### Tensor Shapes & Flow

- **Embeddings**: Words are embedded into vectors of size 512.
- **Flow**: Vectors flow through the model, maintaining their size (for the most part) at each layer.
- **Batching**: Visualizes how multiple words (rows in a matrix) are processed in parallel.

### Self-Attention Visualized

- **Vectors**: Creates Query ($q$), Key ($k$), and Value ($v$) vectors for each word by multiplying embeddings with weight matrices ($W^Q, W^K, W^V$).
- **Score Calculation**:
  1.  $q \cdot k$
  2.  Divide by $\sqrt{d_k}$ (e.g., 8).
  3.  Softmax.
  4.  Multiply by $v$.
  5.  Sum.
- **Matrix Form**: Shows the operation as $X \times W^Q = Q$, etc., culminating in $\text{softmax}(\frac{QK^T}{\sqrt{d_k}})V$.

### Multi-Head Attention

- **Concept**: Run the self-attention process 8 times in parallel with different weight matrices.
- **Output**: Results in 8 different $Z$ matrices (output vectors).
- **Concatenation**: Since the feed-forward layer expects a single matrix, the 8 $Z$ matrices are concatenated and multiplied by $W^O$ to produce the final output.

### Positional Encoding

- **Visual Pattern**: Shows the sinusoidal pattern of positional encodings as a heatmap (alternating bands).
- **Intuition**: Adding these vectors provides meaningful distances between embedding vectors.

### The Decoder Side

- **Masking**: Explains how the self-attention in the decoder is masked (future positions set to $-\infty$ before softmax) to prevent peeking.
- **Encoder-Decoder Attention**: The decoder pays attention to the _encoder's_ output stack (Keys and Values come from Encoder, Query comes from Decoder).

### Final Layer (Logit Lens equivalent)

- **Linear + Softmax**: The decoder stack output passes through a linear layer (projecting to vocab size) and then softmax to get probabilities.

## Relevance to GPT Architecture Lab

- **Visual Inspiration**: This is the _gold standard_ for the visual style requested. The "signal flow" animations and "matrix calculation" diagrams in the Lab should heavily borrow from Alammar's style (clear blocks, color-coding, step-by-step flow).
- **Explanations**: The "Rigor on demand" sections can use the simplified explanations here as the "default" view and the math from the original paper as the "expanded" view.
- **Sub-modules**:
  - **Foundation**: The Encoder/Decoder stack visuals.
  - **Causal Self-Attention**: The "beast with many heads" and matrix multiplication visuals.
  - **Output Stage**: The Linear + Softmax explanation.

## Key Citations

- [Vaswani et al., 2017] Attention Is All You Need (The source material)
- [Tensor2Tensor] Google's original library (source of the notebook visualization inspiration)
