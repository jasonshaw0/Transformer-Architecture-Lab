# On Layer Normalization in the Transformer Architecture

**Authors**: Ruibin Xiong, Yunchang Yang, Di He, Kai Zheng, Shuxin Zheng, Chen Xing, Huishuai Zhang, Yanyan Lan, Liwei Wang, Tie-Yan Liu
**Date**: 2020 (arXiv:2002.04745)
**Link**: [arXiv:2002.04745](https://arxiv.org/abs/2002.04745)

## Key Concepts

### Post-LN vs. Pre-LN

The paper analyzes two variants of the Transformer based on where Layer Normalization (LN) is applied.

- **Post-LN (Original)**: LN is placed **after** the residual connection.
  $$ x\_{l+1} = \text{LayerNorm}(x_l + \text{Sublayer}(x_l)) $$
  - **Issue**: Gradients near the output layer are large at initialization, leading to unstable training. Requires a careful learning rate warm-up stage.
- **Pre-LN (Proposed/Analyzed)**: LN is placed **inside** the residual connection (before the sub-layer), with an additional final LN before prediction.
  $$ x\_{l+1} = x_l + \text{Sublayer}(\text{LayerNorm}(x_l)) $$
  - **Advantage**: Gradients are well-behaved at initialization at any depth. Training is more stable and does not strictly require a learning rate warm-up stage. Converges faster in many cases.

### Optimization & Stability

- **Warm-up Stage**: Essential for Post-LN to prevent divergence due to large gradients at initialization. Pre-LN allows removing this safe-guard, simplifying hyperparameter tuning.
- **Gradient Norms**: Theoretical analysis shows Post-LN gradient norms grow with depth/layers, whereas Pre-LN gradient norms remain stable (independent of depth).

## Relevance to GPT Architecture Lab

- **Signal Flow & Stability Module**: This paper provides the theoretical backing for the "Signal Flow & Stability" module.
- **Pre-LN Default**: Most modern LLMs (like GPT-2/3, LLaMA) use the Pre-LN formulation for stability. The Lab should likely default to Pre-LN or offer it as a key toggle/explanation in the "Stability" section.
- **Visualizations**: The "Signal Flow" visualization can demonstrate the difference in gradient/signal magnitude between Post-LN and Pre-LN configurations, explaining why one is more stable.
- **Educational Content**: Perfect source material for the "expandable sections" regarding "stability" and "causal constraints" (specifically how signal propagates).

## Key Citations

- [1] Layer Normalization (Ba et al., 2016)
- [Vaswani et al., 2017] Attention Is All You Need (Post-LN origin)
- [He et al., 2016] Deep Residual Learning (ResNets)
