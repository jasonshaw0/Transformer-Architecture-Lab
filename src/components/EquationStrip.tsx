import { useState, useEffect } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import type { SimulationParams } from '../catalog/equations';
import { EquationRegistry } from '../catalog/equations';
import { ChevronDown, ChevronUp, Box } from 'lucide-react';
import clsx from 'clsx';

interface EquationStripProps {
    conceptId: string;
    params: SimulationParams;
}

export const EquationStrip: React.FC<EquationStripProps> = ({ conceptId, params }) => {
    const [expanded, setExpanded] = useState(false);
    const [showShapes, setShowShapes] = useState(false);

    useEffect(() => {
        setExpanded(false);
    }, [conceptId]);

    const concept = EquationRegistry[conceptId];
    if (!concept) return null;

    const tex = expanded ? concept.texExpanded(params) : concept.texDefault(params);

    const html = katex.renderToString(tex, {
        throwOnError: false,
        displayMode: true,
        trust: true
    });

    const shapeHint = showShapes ? (() => {
        const vocabSize = (params as any).V ?? 'V';
        switch (concept.id) {
            case 'input_embedding':
                return `X_token shape: ${params.n} x ${params.d_model}`;
            case 'pos_embedding':
                return params.isRoPE
                    ? 'RoPE injects position later; no additive P here.'
                    : `X0 shape after positions: ${params.n} x ${params.d_model}`;
            case 'layer_norm':
                return `Per token vector length d_model = ${params.d_model}`;
            case 'qkv_proj':
                return `Q/K/V: ${params.n} x ${params.d_model} -> ${params.h} heads of d_k=${params.d_k}`;
            case 'attn_scores':
            case 'causal_mask':
            case 'attn_softmax':
                return `Per-head matrix: ${params.n} x ${params.n}`;
            case 'attn_output':
                return `Head output: ${params.n} x ${params.d_k}; concat -> ${params.n} x ${params.d_model}`;
            case 'residual':
            case 'ffn_block':
                return `Residual stream: ${params.n} x ${params.d_model}`;
            case 'unembedding':
            case 'temp_softmax':
                return `Logits/Probs: ${params.n} x ${vocabSize}`;
            default:
                return null;
        }
    })() : null;

    return (
        <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-panel)] flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-2 border-b border-[var(--border-subtle)] bg-[var(--bg-element)]">
                <div className="font-semibold text-sm text-[var(--text-secondary)]">
                    {concept.title}
                </div>
                <div className="flex items-center gap-2">
                    <button
                        className={clsx(
                            "btn-pill flex items-center gap-1",
                            showShapes ? "active" : "inactive"
                        )}
                        onClick={() => setShowShapes(!showShapes)}
                    >
                        <Box size={14} /> Shapes
                    </button>
                    <button
                        className="btn-pill inactive flex items-center gap-1 text-[var(--accent-color)]"
                        onClick={() => setExpanded(!expanded)}
                    >
                        {expanded ? 'Simple' : 'Deep Dive'}
                        {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>
                </div>
            </div>

            {/* Equation Area */}
            <div className="p-6 flex flex-col items-center justify-center min-h-[120px] bg-[var(--bg-app)] transition-all">
                <div
                    className="katex-output text-lg"
                    dangerouslySetInnerHTML={{ __html: html }}
                    style={{ fontSize: expanded ? '1.1em' : '1.25em' }}
                />

                <div className="mt-4 text-center text-sm text-secondary max-w-lg leading-relaxed">
                    {concept.description}
                </div>

                {shapeHint && (
                    <div className="mt-3 text-xs text-secondary leading-relaxed text-center">
                        {shapeHint}
                    </div>
                )}

                {expanded && concept.technicalNotes && (
                    <div className="mt-4 p-3 bg-[var(--bg-panel)] border border-[var(--border-subtle)] rounded text-xs text-secondary max-w-lg text-left">
                        <strong className="block mb-1 text-[var(--accent-color)]">Technical Note:</strong>
                        {concept.technicalNotes}
                    </div>
                )}
            </div>
        </div>
    );
};
