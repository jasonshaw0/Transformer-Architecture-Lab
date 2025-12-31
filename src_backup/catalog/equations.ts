// src/catalog/equations.ts

/**
 * SIMULATION PARAMETERS
 * These are the variables that drive the dynamic LaTeX generation.
 */
export type SimulationParams = {
  n: number;          // Sequence length (e.g., 8)
  d_k: number;        // Head dimension (e.g., 16)
  d_model: number;    // Model dimension (h * d_k)
  h: number;          // Number of heads
  L: number;          // Total number of layers
  T: number;          // Temperature
  isRoPE: boolean;    // Is Rotary Positional Embedding enabled?
  isFFN: boolean;     // Is Feed-Forward Network enabled?
};

/**
 * MATH CONCEPT DEFINITION
 * A single source of truth for every mathematical concept in the app.
 */
export interface MathConcept {
  id: string;
  title: string;
  description: string;
  /**
   * The default "clean" equation (Matrix/Vector form).
   * Returns a LaTeX string based on current params.
   */
  texDefault: (params: SimulationParams) => string;
  /**
   * The rigorous "expanded" equation (Index notation / summation).
   */
  texExpanded: (params: SimulationParams) => string;
  /**
   * Technical footnotes (Markdown allowed).
   */
  technicalNotes?: string;
}

/**
 * THE REGISTRY
 * Organized by the execution pipeline stages defined in the prompt.
 */
export const EquationRegistry: Record<string, MathConcept> = {

  // ========================================================================
  // STAGE 1: EMBEDDINGS & INPUT
  // ========================================================================

  InputEmbedding: {
    id: 'input_embedding',
    title: 'Input Embedding',
    description: 'Converts discrete token IDs into dense vectors.',
    texDefault: () => String.raw`
      X_{\text{token}} = E[t]
    `,
    texExpanded: ({ d_model }) => String.raw`
      X_{i, :} = E_{t_i, :} \in \mathbb{R}^{${d_model}}
    `,
    technicalNotes: 'We perform a O(1) lookup into the learned matrix $E$ for each token in the sequence.'
  },

  PositionalEmbedding: {
    id: 'pos_embedding',
    title: 'Positional Encoding',
    description: 'Injects order information into the sequence.',
    texDefault: ({ isRoPE }) => {
      if (isRoPE) return String.raw`\text{Using Rotary Embeddings (applied at Attention)}`;
      return String.raw`X_0 = X_{\text{token}} + P_{\text{pos}}`;
    },
    texExpanded: ({ isRoPE, n, d_model }) => {
      if (isRoPE) return String.raw`X_{0} = X_{\text{token}} \quad (\text{RoPE applies later})`;
      return String.raw`X_{i,j}^{(0)} = E_{t_i, j} + P_{i, j} \quad \text{for } i \in [1, ${n}], j \in [1, ${d_model}]`;
    },
    technicalNotes: 'Standard GPT uses learned additive embeddings. If RoPE is enabled, this step is skipped in favor of a rotation at the query/key stage.'
  },

  // ========================================================================
  // STAGE 2: PRE-PROCESSING (LAYER NORM)
  // ========================================================================

  LayerNorm: {
    id: 'layer_norm',
    title: 'Layer Normalization',
    description: 'Normalizes the input vector stats to stabilize training (Pre-LN).',
    texDefault: () => String.raw`
      \tilde{x} = \text{LN}(x) = \frac{x - \mu}{\sigma} \cdot \gamma + \beta
    `,
    texExpanded: ({ d_model }) => String.raw`
      \tilde{x}_j = \frac{x_j - \mu}{\sqrt{\sigma^2 + \epsilon}} \cdot \gamma_j + \beta_j \quad \text{sum over } j=1..${d_model}
    `,
    technicalNotes: 'Computed independently for each token vector. $\\gamma$ and $\\beta$ are learned parameters.'
  },

  // ========================================================================
  // STAGE 3: PROJECTIONS (Q, K, V)
  // ========================================================================

  QKVProjections: {
    id: 'qkv_proj',
    title: 'Q/K/V Projections',
    description: 'Projects the normalized input into Query, Key, and Value spaces.',
    texDefault: ({ isRoPE }) => {
      // Show RoPE application here if enabled
      if (isRoPE) return String.raw`Q, K, V = \text{RoPE}(\tilde{X}W^Q, \tilde{X}W^K), \tilde{X}W^V`;
      return String.raw`Q = \tilde{X}W^Q, \quad K = \tilde{X}W^K, \quad V = \tilde{X}W^V`;
    },
    texExpanded: ({ d_model, d_k }) => String.raw`
      q_{i,j} = \sum_{p=1}^{${d_model}} \tilde{x}_{i,p} W^Q_{p,j} \quad j \in [1, ${d_k}]
    `,
    technicalNotes: 'These linear transformations prepare the data for the attention mechanism.'
  },

  RoPE: {
    id: 'rope_details',
    title: 'Rotary Positional Embeddings',
    description: 'Rotates Query and Key vectors to encode relative position.',
    texDefault: () => String.raw`
      \begin{pmatrix} q_1 \\ q_2 \end{pmatrix}' = \begin{pmatrix} \cos \theta & -\sin \theta \\ \sin \theta & \cos \theta \end{pmatrix} \begin{pmatrix} q_1 \\ q_2 \end{pmatrix}
    `,
    texExpanded: () => String.raw`
      q'_{m} = q_m e^{i m \theta} \quad \text{(complex formulation)}
    `,
    technicalNotes: 'Only active if RoPE toggle is ON. Applies rotation pairwise to dimensions.'
  },

  // ========================================================================
  // STAGE 4: ATTENTION MECHANISM
  // ========================================================================

  AttentionScores: {
    id: 'attn_scores',
    title: 'Attention Scores',
    description: 'Computes raw similarity scores between tokens.',
    texDefault: ({ d_k }) => String.raw`
      S = \frac{QK^T}{\sqrt{${d_k}}}
    `,
    texExpanded: ({ d_k }) => String.raw`
      S_{ij} = \frac{1}{\sqrt{${d_k}}} \sum_{d=1}^{${d_k}} Q_{id} K_{jd}
    `,
    technicalNotes: 'Scaling by $1/\\sqrt{d_k}$ prevents gradients from vanishing in the softmax.'
  },

  CausalMask: {
    id: 'causal_mask',
    title: 'Causal Masking',
    description: 'Ensures tokens can only attend to past positions.',
    texDefault: () => String.raw`
      M_{ij} = \begin{cases} 0 & \text{if } j \leq i \\ -\infty & \text{if } j > i \end{cases}
    `,
    texExpanded: ({ n }) => String.raw`
      S'_{ij} = S_{ij} + M_{ij} \quad i,j \in [1, ${n}]
    `,
    technicalNotes: 'Added to scores before softmax. effectively sets probability to zero for future tokens.'
  },

  Softmax: {
    id: 'attn_softmax',
    title: 'Attention Weights',
    description: 'Converts scores into probabilities summing to 1.',
    texDefault: () => String.raw`
      A = \text{softmax}(S')
    `,
    texExpanded: ({ n }) => String.raw`
      A_{ij} = \frac{\exp(S'_{ij} - \max_k S'_{ik})}{\sum_{r=1}^{${n}} \exp(S'_{ir} - \max_k S'_{ik})}
    `,
    technicalNotes: 'We subtract the row-max for numerical stability (float32 safety).'
  },

  AttentionOutput: {
    id: 'attn_output',
    title: 'Weighted Sum (Z)',
    description: 'Aggregates Values weighted by Attention probabilities.',
    texDefault: () => String.raw`
      Z = A V
    `,
    texExpanded: ({ n, d_k }) => String.raw`
      Z_{ij} = \sum_{r=1}^{${n}} A_{ir} V_{rj} \quad j \in [1, ${d_k}]
    `,
  },

  OutputProjection: {
    id: 'out_proj',
    title: 'Output Projection',
    description: 'Projects concatenated head outputs back to model dimension.',
    texDefault: () => String.raw`
      Y = Z W^O
    `,
    texExpanded: ({ h, d_k, d_model }) => String.raw`
      Y_{i,j} = \sum_{p=1}^{${h} \cdot ${d_k}} Z_{i,p}^{\text{concat}} W^O_{p,j}
    `,
  },

  ResidualConnection: {
    id: 'residual',
    title: 'Residual Connection',
    description: 'The "highway" that preserves gradient flow.',
    texDefault: () => String.raw`
      x_{\ell} = x_{\ell-1} + Y
    `,
    texExpanded: () => String.raw`
      x_{\ell}[i, j] = x_{\ell-1}[i, j] + Y[i, j]
    `,
    technicalNotes: 'Crucial for training deep networks. Allows signals to bypass the block.'
  },

  // ========================================================================
  // STAGE 6: FEED FORWARD (OPTIONAL)
  // ========================================================================

  FFN: {
    id: 'ffn_block',
    title: 'Feed-Forward Network',
    description: 'Position-wise non-linear processing block.',
    texDefault: () => String.raw`
      \text{FFN}(x) = \text{GELU}(x W_1) W_2
    `,
    texExpanded: ({ d_model }) => String.raw`
      z_j = \sum_{k=1}^{4 \times ${d_model}} \text{GELU}(\dots)_k (W_2)_{kj}
    `,
    technicalNotes: 'Usually expands dimension by 4x. Only active if FFN is enabled.'
  },

  // ========================================================================
  // STAGE 7: UNEMBEDDING & OUTPUT
  // ========================================================================

  Unembedding: {
    id: 'unembedding',
    title: 'Unembedding / Logits',
    description: 'Projects the final state into vocabulary scores.',
    texDefault: () => String.raw`
      z = x_{\text{final}} W^U
    `,
    texExpanded: ({ d_model }) => String.raw`
      z_{i, v} = \sum_{k=1}^{${d_model}} x_{i, k} W^U_{k, v}
    `,
    technicalNotes: '$z$ represents the raw logits for each token in the vocabulary.'
  },

  TempSoftmax: {
    id: 'temp_softmax',
    title: 'Temperature Softmax',
    description: 'Converts logits to next-token probabilities.',
    texDefault: ({ T }) => String.raw`
      P(t_{next} | t_{1:i}) = \text{softmax}(z_i / ${T})
    `,
    texExpanded: ({ T }) => String.raw`
      p_v = \frac{\exp(z_v / ${T})}{\sum_{w \in V} \exp(z_w / ${T})}
    `,
    technicalNotes: 'Higher temperature ($T>1$) flattens the distribution (more creative); lower ($T<1$) sharpens it.'
  },

  Entropy: {
    id: 'entropy',
    title: 'Entropy',
    description: 'Measures the uncertainty of the prediction.',
    texDefault: () => String.raw`
      H(p) = - \sum p(x) \log p(x)
    `,
    texExpanded: () => String.raw`
      H = - \sum_{v \in V} p_v \ln(p_v)
    `,
  },

  CrossEntropy: {
    id: 'cross_entropy',
    title: 'Cross Entropy Loss',
    description: 'The loss function used to train the model.',
    texDefault: () => String.raw`
      \mathcal{L} = - \log p(\text{target})
    `,
    texExpanded: () => String.raw`
      \mathcal{L} = - \sum_{v \in V} y_v \log p_v
    `,
    technicalNotes: 'Where $y$ is the one-hot vector of the actual next token.'
  }
};