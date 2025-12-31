import { useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, RefreshCw } from 'lucide-react';
import clsx from 'clsx';

export const STAGES = [
    { id: 'input', label: 'Input Tokens', conceptId: 'input_embedding' },
    { id: 'embed', label: 'Embeddings', conceptId: 'input_embedding' },
    { id: 'pos', label: 'Positional', conceptId: 'pos_embedding' },
    { id: 'ln1', label: 'Layer Norm 1', conceptId: 'layer_norm' },
    { id: 'qkv', label: 'QKV Proj', conceptId: 'qkv_proj' },
    { id: 'scores', label: 'Scores', conceptId: 'attn_scores' },
    { id: 'mask', label: 'Mask', conceptId: 'causal_mask' },
    { id: 'soft', label: 'Softmax', conceptId: 'attn_softmax' },
    { id: 'out', label: 'Output', conceptId: 'attn_output' },
    { id: 'resid', label: 'Residual', conceptId: 'residual' },
    { id: 'ffn', label: 'FFN', conceptId: 'ffn_block' },
    { id: 'ln_f', label: 'Final Norm', conceptId: 'layer_norm' },
    { id: 'logits', label: 'Unembed', conceptId: 'unembedding' },
    { id: 'probs', label: 'Softmax', conceptId: 'temp_softmax' },
] as const;

export type StageId = typeof STAGES[number]['id'];

interface StageControllerProps {
    currentStageIdx: number;
    setStageIdx: (idx: number) => void;
    isPlaying: boolean;
    setIsPlaying: (playing: boolean) => void;
}

export const StageController: React.FC<StageControllerProps> = ({
    currentStageIdx, setStageIdx, isPlaying, setIsPlaying
}) => {

    // Auto-play logic
    useEffect(() => {
        let interval: ReturnType<typeof setInterval>;
        if (isPlaying) {
            interval = setInterval(() => {
                setStageIdx((currentStageIdx + 1) % STAGES.length);
            }, 1500);
        }
        return () => clearInterval(interval);
    }, [isPlaying, currentStageIdx, setStageIdx]);

    return (
        <div className="flex-col gap-2">
            {/* Controls */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <button
                        className="btn-icon"
                        onClick={() => setIsPlaying(!isPlaying)}
                        title={isPlaying ? "Pause" : "Play"}
                    >
                        {isPlaying ? <Pause size={18} /> : <Play size={18} />}
                    </button>
                    <button
                        className="btn-icon"
                        onClick={() => setStageIdx(Math.max(0, currentStageIdx - 1))}
                        disabled={currentStageIdx === 0}
                        title="Previous Step"
                    >
                        <SkipBack size={18} />
                    </button>
                    <button
                        className="btn-icon"
                        onClick={() => setStageIdx(Math.min(STAGES.length - 1, currentStageIdx + 1))}
                        disabled={currentStageIdx === STAGES.length - 1}
                        title="Next Step"
                    >
                        <SkipForward size={18} />
                    </button>
                    <button
                        className="btn-icon"
                        onClick={() => setStageIdx(0)}
                        title="Reset"
                    >
                        <RefreshCw size={16} />
                    </button>
                </div>
            </div>

            {/* Progress Bar / Pills */}
            <div className="flex flex-wrap gap-2 pb-2">
                {STAGES.map((stage, idx) => (
                    <button
                        key={idx} // Use idx as key since IDs might repeat for same concept
                        onClick={() => setStageIdx(idx)}
                        className={clsx(
                            "btn-pill transition-colors",
                            idx === currentStageIdx ? "active" : "inactive"
                        )}
                    >
                        {stage.label}
                    </button>
                ))}
            </div>
        </div>
    );
};
