# Attention Is All You Need

**Authors**: Ashish Vaswani, Noam Shazeer, Niki Parmar, Jakob Uszkoreit, Llion Jones, Aidan N. Gomez, Łukasz Kaiser, Illia Polosukhin
**Date**: 2017 (v7 Aug 2023)
**Link**: [arXiv:1706.03762](https://arxiv.org/abs/1706.03762)

## Key Concepts & Architecture

### The Transformer

The paper proposes the Transformer, a model architecture relying entirely on an attention mechanism to draw global dependencies between input and output, eschewing recurrence and convolutions.

- **Encoder-Decoder Structure**: The original Transformer has both an encoder and a decoder. (Note: GPT is a decoder-only architecture).
  - **Encoder**: Stack of $N=6$ identical layers. Each layer has two sub-layers: Multi-Head Self-Attention and Position-wise Feed-Forward Network.
  - **Decoder**: Stack of $N=6$ identical layers. Has a third sub-layer acting as multi-head attention over the encoding output. Crucially, the self-attention sub-layer is **masked** to prevent positions from attending to subsequent positions (preserving auto-regressive property).

### Scaled Dot-Product Attention

The core attention mechanism.

- **Inputs**: Queries ($Q$), Keys ($K$), Values ($V$).
- **Formula**:
  $$ \text{Attention}(Q, K, V) = \text{softmax}\left(\frac{QK^T}{\sqrt{d_k}}\right)V $$
- **Scaling Factor**: $\frac{1}{\sqrt{d_k}}$ is used to counteract the effect of large dot products pushing softmax into regions with small gradients.

### Multi-Head Attention

Instead of performing a single attention function, the model linearly projects queries, keys, and values $h$ times with different learned projections.

- Allows the model to jointly attend to information from different representation subspaces at different positions.
- **Formula**:
  $$ \text{MultiHead}(Q, K, V) = \text{Concat}(\text{head}\_1, ..., \text{head}\_h)W^O $$
  where $\text{head}_i = \text{Attention}(QW_i^Q, KW_i^K, VW_i^V)$

### Position-wise Feed-Forward Networks

Each layer contains a fully connected feed-forward network applied to each position separately and identically.

- **Structure**: Two linear transformations with a ReLU activation in between.
  $$ \text{FFN}(x) = \max(0, xW_1 + b_1)W_2 + b_2 $$
- **Dimensions**: Input/output dimension $d_{model} = 512$, inner-layer dimension $d_{ff} = 2048$.

### Positional Encoding

Since the model contains no recurrence or convolution, position information must be injected.

- **Method**: Sine and cosine functions of different frequencies.
  $$ PE*{(pos, 2i)} = \sin(pos/10000^{2i/d*{model}}) $$
  $$ PE*{(pos, 2i+1)} = \cos(pos/10000^{2i/d*{model}}) $$
- **Rationale**: Hypothesized to allow the model to easily learn to attend by relative positions.
- **GPT Lab Relevance**: The prompt mentions "Default to learned additive, with an optional RoPE toggle". This paper establishes the baseline sinusoidal approach, though learned embeddings (cited as [9]) were also experimented with and found to produce identical results.

### Residual Connections & Normalization

- Each sub-layer is followed by **Layer Normalization**.
- A **residual connection** is employed around each sub-layer: $\text{LayerNorm}(x + \text{Sublayer}(x))$.

## Relevance to GPT Architecture Lab

- **Foundation**: This paper provides the foundational blocks (Attention, FFN, LayerNorm, Residuals) for the "Foundation" and "Causal Self-Attention" modules of the Lab.
- **Visualizations**: The paper shows attention visualizations (Figures 3, 4, 5) which are directly relevant to the "heatmaps" and interpretation features requested.
- **Complexity**: Table 1 provides complexities for Self-Attention ($O(n^2 \cdot d)$) vs Recurrent ($O(n \cdot d^2)$), which is key for the "Complexity" explanations in the "Rigor on demand" sections.
- **Dimensions**: Provides standard values for $d_{model}$ (512), $d_{ff}$ (2048), $h$ (8) which can serve as defaults or references.

## Key Citations

- [1] Layer Normalization (Ba et al., 2016)
- [9] Convolutional Sequence to Sequence Learning (Gehring et al., 2017) - Mentioned for Learned Positional Embeddings.
- [3] Byte Pair Encoding (Sennrich et al., 2015) - Relevant for the Tokenizer/Embeddings module.
