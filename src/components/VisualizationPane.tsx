import type { SimulationState, TokenState, GPTConfig } from '../compute/types';
import { MatrixHeatmap } from './visuals/MatrixHeatmap';
import { STAGES } from './StageController';

interface VisualizationPaneProps {
    stageIdx: number;
    simulation: SimulationState;
    tokens: TokenState[];
    config: GPTConfig;
}

export const VisualizationPane: React.FC<VisualizationPaneProps> = ({ stageIdx, simulation, tokens, config }) => {
    const stage = STAGES[stageIdx];

    const activeLayerIdx = 0; // Default to layer 0 for deep dive
    const layer = simulation.layers[activeLayerIdx];

    const renderContent = () => {
        switch (stage.id) {
            case 'input':
                return (
                    <div className="text-center p-8">
                        <h3 className="text-xl font-bold mb-2">Input Processing</h3>
                        <p className="max-w-md mx-auto text-secondary">
                            The raw text is tokenized into integer IDs.
                            These IDs are the indices into the vocabulary.
                        </p>
                    </div>
                );
            case 'embed':
            case 'pos':
                return (
                    <MatrixHeatmap
                        data={simulation.embeddings}
                        rowsLabel={tokens}
                        title="Embedding Matrix (Tokens x Dimensions)"
                        valueRange={[-2, 2]}
                    />
                );

            case 'scores':
            case 'mask':
            case 'soft':
                if (!layer) return <div>Layer data not found</div>;
                return (
                    <div className="flex flex-col gap-4">
                        <div className="text-center text-sm mb-4">
                            Showing Attention Head 0 (of {config.h})
                        </div>
                        <MatrixHeatmap
                            data={stage.id === 'soft' ? layer.weights[0] : (stage.id === 'scores' ? layer.raw_scores[0] : layer.scores[0])}
                            rowsLabel={tokens}
                            colsLabel={tokens}
                            title={stage.id === 'soft' ? "Attention Probabilities" : (stage.id === 'scores' ? "Raw Scores (QK^T)" : "Masked Scores")}
                            colorScale={stage.id === 'soft' ? 'sequential' : 'diverging'}
                            valueRange={stage.id === 'soft' ? [0, 1] : undefined}
                        />
                    </div>
                );

            case 'logits':
            case 'probs':
                return (
                    <div className="overflow-x-auto">
                        <MatrixHeatmap
                            data={stage.id === 'probs' ? simulation.probs : simulation.logits}
                            rowsLabel={tokens}
                            title={stage.id === 'probs' ? "Next Token Probabilities" : "Output Logits"}
                            colorScale={stage.id === 'probs' ? 'sequential' : 'diverging'}
                        />
                    </div>
                );

            default:
                return (
                    <div className="flex items-center justify-center h-64 text-tertiary bg-gray-50 border-2 border-dashed rounded">
                        Visualization for {stage.label} coming soon.
                    </div>
                );
        }
    };

    return (
        <div className="w-full flex flex-col items-center p-4 gap-4">
            {/* Visualization Only - StageInfo removed */}
            <div className="w-full max-w-3xl flex justify-center">
                {renderContent()}
            </div>
        </div>
    );
};
