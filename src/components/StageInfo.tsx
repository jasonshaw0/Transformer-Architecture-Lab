import { useState } from 'react';
import { ChevronDown, ChevronUp, BookOpen } from 'lucide-react';
import type { StageId } from './StageController';

interface StageInfoProps {
  stageId: StageId;
}

const STAGE_CONTENT: Record<StageId, { title: string; general: string; technical: string }> = {
  input: {
    title: "Tokenization (Input)",
    general: "We start by turning the text into an ordered list of token IDs. Each slot in the context window is just a small integer the model will look up.",
    technical: "Tokens form a vector t in [0, V)^n. No BPE here: IDs are pulled directly from the curated vocab, with PAD filling unused positions."
  },
  embed: {
    title: "Vector Lookup (Embeddings)",
    general: "Every token ID grabs a learned row from the embedding table, giving the model a dense meaning vector for that position.",
    technical: "X_token[i] = E[t_i] with E in R^(V x d_model). Rows use deterministic init here and are learnable in a full model."
  },
  pos: {
    title: "Adding Context (Positions)",
    general: "Order matters. We add a position vector to each token embedding so the model knows where each word sits in the sequence.",
    technical: "If RoPE is OFF: X0[i] = X_token[i] + P[i], with P in R^(n x d_model). If RoPE is ON: skip the add; position enters later when Q/K are rotated."
  },
  ln1: {
    title: "Layer Norm 1",
    general: "Each token vector is normalized so its features have a steady mean and variance before attention does any routing.",
    technical: "Pre-LN per token: x_hat = (x - mu) / sqrt(var + eps) * gamma + beta, where mu and sigma are computed across the d_model features."
  },
  qkv: {
    title: "Feature Projection (Q/K/V)",
    general: "The normalized stream is projected into Queries (what I want), Keys (what I have), and Values (what I share), split across heads.",
    technical: "Q = x_hat W_Q, K = x_hat W_K, V = x_hat W_V with W in R^(d_model x d_model). Split into h heads of size d_k; apply RoPE to Q/K if enabled."
  },
  scores: {
    title: "Routing Information (Scores)",
    general: "Dot products between queries and keys score how relevant each past token is to the current one.",
    technical: "Per head: S = Q K^T / sqrt(d_k), yielding an n x n matrix of pre-mask scores."
  },
  mask: {
    title: "Causal Guard (Mask)",
    general: "Future positions are hidden so each token can only draw from itself and the past.",
    technical: "Entries with j > i are set to -inf (implemented as a large negative value) before softmax, enforcing causality."
  },
  soft: {
    title: "Attention Weights",
    general: "Softmax converts the masked scores into probabilities that sum to 1 across each row. These are the actual attention weights.",
    technical: "Row-wise softmax with max subtraction for stability: A_ij = exp(S'_ij - max_k S'_ik) / sum_k exp(S'_ik - max_k S'_ik)."
  },
  out: {
    title: "Value Mix (AV)",
    general: "Value vectors are blended using those attention weights, producing a context vector for each token position.",
    technical: "Per head: Z_i = sum_j A_ij V_j. Heads are concatenated and later projected with W_O."
  },
  resid: {
    title: "Residual Add",
    general: "The attention output is added back to the residual stream so new insights ride alongside the original signal.",
    technical: "y = concat_heads W_O, then x_mid = x_in + y (elementwise). This skip path keeps gradients flowing in deep stacks."
  },
  ffn: {
    title: "Processing (FFN)",
    general: "Optionally, a small MLP refines each token independently for richer local features.",
    technical: "x_hat2 = LN(x_mid); hidden = GELU(x_hat2 W1); output = hidden W2; final residual add: x_out = x_mid + output. Only active when FFN is toggled on."
  },
  ln_f: {
    title: "Final Layer Norm",
    general: "One more normalization keeps scales tidy before we turn the stream into vocabulary scores.",
    technical: "LayerNorm with learned gamma/beta applied to the final residual stream x_L."
  },
  logits: {
    title: "Unembedding (Logits)",
    general: "Each position is projected into vocabulary space to produce a raw score for every possible token.",
    technical: "z = x_final W_U, where W_U in R^(d_model x V). Rows correspond to sequence positions; columns to vocab entries."
  },
  probs: {
    title: "Prediction (Softmax)",
    general: "Temperature-scaled softmax turns logits into probabilities; the highest value is the model's next-token guess.",
    technical: "p = softmax(z / T). Lower T sharpens; higher T flattens. Entropy and top-1 confidence track how peaked the distribution is."
  }
};

export const StageInfo: React.FC<StageInfoProps> = ({ stageId }) => {
  const [expanded, setExpanded] = useState(false);
  const content = STAGE_CONTENT[stageId];

  if (!content) return null;

  return (
    <div className="card-panel" style={{ background: 'var(--bg-element)', borderColor: 'var(--border-strong)' }}>
      <div className="flex items-start gap-3">
        <div className="p-2 bg-[var(--accent-color)] text-[var(--bg-app)] rounded-md shrink-0" aria-hidden>
          <BookOpen size={16} />
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-bold text-sm text-[var(--text-primary)]">
              {content.title}
            </h3>
            <span className="text-xs text-tertiary font-semibold uppercase tracking-wide" style={{ fontSize: '0.7rem' }}>
              General
            </span>
          </div>

          <p className="text-sm text-[var(--text-primary)]" style={{ lineHeight: 1.5 }}>
            {content.general}
          </p>

          <button
            onClick={() => setExpanded(!expanded)}
            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--accent-color)] transition-colors"
          >
            {expanded ? "Hide Technical Details" : "Show Technical Details"}
            {expanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
          </button>

          {expanded && (
            <div className="mt-2 pt-2 border-t border-[var(--border-subtle)]">
              <div className="text-xs text-tertiary font-semibold uppercase tracking-wide mb-1" style={{ fontSize: '0.7rem' }}>
                Technical
              </div>
              <p className="text-xs font-mono text-[var(--text-secondary)] bg-[var(--bg-app)] p-2 rounded border border-[var(--border-subtle)]" style={{ lineHeight: 1.5 }}>
                {content.technical}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
