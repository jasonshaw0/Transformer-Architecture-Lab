import type { TokenState } from '../compute/types';
import { Type } from 'lucide-react';

interface TokenStripProps {
    tokens: TokenState[];
    setTokens: (tokens: TokenState[]) => void;
    editable?: boolean;
    configN: number; // max context length
}

export const TokenStrip: React.FC<TokenStripProps> = ({ tokens, configN }) => {

    return (
        <div className="card-panel">
            <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-secondary uppercase tracking-wide flex items-center gap-2">
                    <Type size={14} /> Input Sequence
                </h3>
                <span className="text-xs text-tertiary">{tokens.filter(t => t.token !== 'PAD').length} / {configN} Tokens</span>
            </div>

            <div className="flex gap-2 flex-wrap justify-center py-2 bg-[var(--bg-panel)] rounded-lg border border-[var(--border-subtle)]">
                {tokens.map((t, i) => {
                    const isPad = t.token === 'PAD';
                    return (
                        <div key={i} className="group relative flex flex-col items-center gap-1">
                            <div
                                className={`w-12 h-12 flex items-center justify-center border rounded-md font-mono text-sm transition-all ${isPad
                                    ? "border-dashed border-[var(--border-subtle)] text-[var(--text-tertiary)] bg-transparent"
                                    : "border-[var(--border-strong)] bg-white dark:bg-black shadow-sm"
                                    }`}
                            >
                                {isPad ? (
                                    <span className="opacity-20">{i}</span>
                                ) : (
                                    t.id
                                )}
                            </div>

                            {/* Token Text Label */}
                            <span className={`text-xs font-medium max-w-[3rem] truncate text-center ${isPad ? "opacity-0" : "text-primary"
                                }`}>
                                {isPad ? "_" : t.token}
                            </span>
                        </div>
                    );
                })}
            </div>

            <div className="mt-3 text-center">
                <p className="text-xs text-tertiary">
                    Tokens are fixed to N={configN} in this simplified lab.
                    <br />Modify context window in settings to change.
                </p>
            </div>
        </div>
    );
};
