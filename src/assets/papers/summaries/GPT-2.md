# Language Models are Unsupervised Multitask Learners (GPT-2)

**Authors**: Alec Radford, Jeffrey Wu, Rewon Child, David Luan, Dario Amodei, Ilya Sutskever
**Date**: 2019
**Link**: [OpenAI Paper](https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf)

## Key Concepts & Architecture

### The Architecture

The model is a **Transformer-based** architecture, largely following the original OpenAI GPT model (2018), with a few critical modifications that define the standard for modern decoder-only LLMs.

- **Decoder-Only**: It uses a stack of decoder blocks (unlike the original Transformer's Encoder-Decoder).
- **Layer Normalization (Pre-LN)**: Layer normalization was moved to the **input** of each sub-block (similar to ResNet). An additional layer normalization was added after the final self-attention block.
  - _Note_: This directly relates to the "Signal Flow & Stability" module and the stability insights from the "On Layer Normalization" paper.
- **Initialization**: Weights of residual layers were scaled by $1/\sqrt{N}$ (where $N$ is the number of residual layers) to account for accumulation on the residual path.
- **Vocabulary**: Expanded to 50,257 tokens using Byte Pair Encoding (BPE).
- **Context Size**: Increased from 512 to 1024 tokens.

### Unsupervised Multitask Learning

- **Core Hypothesis**: Language models can learn downstream tasks (translation, summarization, QA) without explicit supervision, simply by being trained to predict the next token on a vast, diverse dataset.
- **Zero-Shot Transfer**: The paper demonstrates that the model can perform these tasks in a zero-shot setting (no fine-tuning) by conditioning the model with natural language prompts (e.g., "English sentence = French sentence").

### Dataset (WebText)

- Created a new dataset by scraping outbound links from Reddit (with 3+ karma) to ensure quality.
- Diverse domains and contexts are crucial for the model to learn generalizable "multitask" capabilities.

## Relevance to GPT Architecture Lab

- **Blueprint for the Lab**: The "GPT Architecture Lab" is essentially building a miniature version of this architecture.
- **Pre-LN Defaults**: The decision to move Layer Norm to the input (Pre-LN) is the standard the Lab should follow for stability.
- **Weight Scaling**: The $1/\sqrt{N}$ scaling at initialization is a key detail for the "Foundation" or "Stability" module to ensure the visualizer shows a stable signal flow.
- **Input Representation**: The paper highlights BPE as a "practical middle ground" between character and word levels. This supports the Lab's requirement for a "Tiny vocabulary" module that allows switching between modes.
- **Capabilities**: Explains _why_ we are building this: next-token prediction leads to emergent capabilities.

## Key Citations

- [Vaswani et al., 2017] Attention Is All You Need
- [Ba et al., 2016] Layer Normalization
- [Sennrich et al., 2015] Byte Pair Encoding
