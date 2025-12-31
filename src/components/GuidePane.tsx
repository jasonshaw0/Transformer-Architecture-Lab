import { useState } from 'react';
import { BookOpen, List, GraduationCap, ChevronDown, ChevronUp } from 'lucide-react';
import { STAGE_CONTENT } from '../catalog/StageContent';

interface GuidePaneProps {
    stageId: string;
}

export const GuidePane: React.FC<GuidePaneProps> = ({ stageId }) => {
    const content = STAGE_CONTENT[stageId];
    // Default "Deep Dive" to collapsed, per user request.
    const [showDeepDive, setShowDeepDive] = useState(false);

    if (!content) {
        return <div className="p-8 text-center text-secondary">Select a stage to view documentation.</div>;
    }

    return (
        <div className="w-full h-full p-6 overflow-y-auto">
            <div className="max-w-3xl mx-auto flex flex-col gap-8">

                {/* Header */}
                <div>
                    <h1 className="text-2xl font-bold text-[var(--text-primary)] mb-2">{content.title}</h1>
                    <div className="h-1 w-20 bg-[var(--accent-color)] rounded-full"></div>
                </div>

                {/* Section 1: The Basics (What is this?) */}
                <section>
                    <div className="flex items-center gap-2 mb-3 text-[var(--accent-color)]">
                        <BookOpen size={20} />
                        <h2 className="font-bold uppercase tracking-wide text-sm">Concept Summary</h2>
                    </div>
                    <div className="p-4 bg-[var(--bg-panel)] rounded-lg border border-[var(--border-subtle)] text-lg leading-relaxed text-[var(--text-primary)]">
                        {content.general}
                    </div>
                </section>

                {/* Section 2: Instructions (What should I do?) - Placeholder for now until we write specific steps */}
                <section>
                    <div className="flex items-center gap-2 mb-3 text-[var(--text-secondary)]">
                        <List size={20} />
                        <h2 className="font-bold uppercase tracking-wide text-sm">What to Observe</h2>
                    </div>
                    <ul className="list-disc pl-5 space-y-2 text-[var(--text-primary)]">
                        <li>Observe how the values relate to the current input tokens.</li>
                        <li>Hover over cells in the Lab view (switch tabs) to see exact values.</li>
                        <li>Notice patterns (diagonal lines, clusters) in the heatmaps.</li>
                    </ul>
                </section>

                {/* Section 3: Deep Dive (The Math) */}
                <section className="mt-4 pt-6 border-t border-[var(--border-subtle)]">
                    <button
                        onClick={() => setShowDeepDive(!showDeepDive)}
                        className="flex items-center justify-between w-full text-left group"
                    >
                        <div className="flex items-center gap-2 text-[var(--text-tertiary)] group-hover:text-[var(--text-primary)] transition-colors">
                            <GraduationCap size={20} className="group-hover:text-[var(--accent-color)]" />
                            <h2 className="font-bold uppercase tracking-wide text-sm">Technical Deep Dive</h2>
                        </div>
                        {showDeepDive ? <ChevronUp size={20} className="text-[var(--text-secondary)]" /> : <ChevronDown size={20} className="text-[var(--text-secondary)]" />}
                    </button>

                    {showDeepDive && (
                        <div className="mt-4 p-4 bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg font-mono text-sm text-[var(--text-secondary)] animate-in fade-in slide-in-from-top-2 duration-200">
                            <p style={{ lineHeight: 1.6 }}>{content.technical}</p>
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
};
