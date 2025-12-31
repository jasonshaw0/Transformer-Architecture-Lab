import { Info } from 'lucide-react';
import { STAGE_CONTENT } from '../catalog/StageContent';

interface LabQuickInfoProps {
    stageId: string;
}

export const LabQuickInfo: React.FC<LabQuickInfoProps> = ({ stageId }) => {
    const content = STAGE_CONTENT[stageId];

    if (!content) return null;

    return (
        <div className="flex items-center gap-3 p-3 bg-[var(--accent-light)] border border-[var(--accent-color)] rounded-lg text-[var(--text-primary)]">
            <div className="text-[var(--accent-color)] shrink-0">
                <Info size={20} />
            </div>
            <div>
                <h3 className="text-sm font-bold text-[var(--accent-dark)]">{content.title}</h3>
                <p className="text-sm text-[var(--text-secondary)] leading-tight">
                    {content.general}
                </p>
            </div>
        </div>
    );
};
