import { Link } from 'react-router-dom';
import { ArrowLeft, Brain, Cpu, Map, BarChart2, Eye, Layout, FileText, ArrowRight } from 'lucide-react';
import { Header } from '../components/Header';

export const ML101Page = () => {
    return (
        <div className="app-shell">
            <Header />

            <main className="flex-1 overflow-y-auto scroll-smooth" style={{ minHeight: 0 }}>
                <div className="max-w-3xl mx-auto px-6 py-12 md:px-8 md:py-1 pb-10">

                    {/* Header Section */}
                    <div className="mb-2 border-b border-[var(--border-subtle)] pb-8">
                        <Link to="/" className="inline-flex items-center gap-2 text-[var(--text-secondary)] hover:text-[var(--accent-color)] mb-6 transition-colors text-sm font-semibold">
                            <ArrowLeft size={16} />
                            Back to Home
                        </Link>
                        <h1 className="text-4xl font-bold mb-1 tracking-tight">Machine Learning 101</h1>
                        <p className="text-xl text-[var(--text-secondary)]">The concepts you need to understand this lab.</p>
                    </div>

                    <div className="space-y-20">
                        {/* Section 1: The Big Picture */}
                        <section>
                            <div className="flex items-center gap-3 mb-6 text-[var(--accent-color)]">
                                <Brain size={32} />
                                <h2 className="text-3xl font-bold">It’s just a "Next Word" Predictor.</h2>
                            </div>
                            <div className="prose text-lg text-[var(--text-secondary)] leading-relaxed space-y-4">
                                <p>
                                    At its heart, a GPT is playing a very sophisticated game of <strong>"fill in the blank."</strong> It reads the text you provide (the context) and asks one simple question:
                                </p>
                                <blockquote className="pl-4 border-l-4 border-[var(--accent-color)] italic text-[var(--text-primary)] font-medium my-6">
                                    "Based on everything I've learned from reading the internet, what word is most likely to come next?"
                                </blockquote>
                                <p>
                                    It doesn't "think" in the human sense. It calculates probabilities. By predicting one word, adding it to the sequence, and then predicting the next, it builds coherent sentences, paragraphs, and even code.
                                </p>
                            </div>
                        </section>

                        {/* Section 2: Core Concepts */}
                        <section>
                            <div className="mb-8">
                                <h2 className="text-3xl font-bold mb-2 flex items-center gap-3">
                                    <Cpu size={32} className="text-[var(--accent-color)]" />
                                    Core Concepts
                                </h2>
                                <p className="text-[var(--text-secondary)] italic">(Think of these as the assembly line steps)</p>
                            </div>

                            <div className="space-y-8">
                                {/* 1. Tokens */}
                                <div className="p-8 bg-[var(--bg-panel)] rounded-2xl border border-[var(--border-subtle)] hover:border-[var(--border-strong)] transition-colors">
                                    <h3 className="text-xl font-bold mb-1 text-[var(--accent-color)] flex items-center gap-2">
                                        <span className="bg-[var(--accent-light)] w-8 h-8 rounded-full flex items-center justify-center text-sm">1</span>
                                        Text Legos
                                    </h3>
                                    <div className="ml-10">
                                        <h4 className="text-sm font-semibold uppercase tracking-wide text-[var(--text-tertiary)] mb-3">Tokens (The Input)</h4>
                                        <p className="text-[var(--text-secondary)] leading-relaxed mb-4">
                                            Computers can't read English; they only read numbers. Before the model sees anything, we chop your text into small chunks called <strong>tokens</strong>.
                                        </p>
                                        <div className="bg-[var(--bg-app)] p-4 rounded-lg border border-[var(--border-subtle)] text-sm space-y-2">
                                            <p>Sometimes a token is a whole word (<code className="bg-[var(--bg-element)] px-1 rounded">"apple"</code>).</p>
                                            <p>Sometimes it's part of a word (<code className="bg-[var(--bg-element)] px-1 rounded">"ing"</code> in "playing").</p>
                                        </div>
                                        <p className="text-[var(--text-secondary)] mt-4">
                                            These tokens are converted into ID numbers. To the model, your sentence is just a list of integers.
                                        </p>
                                    </div>
                                </div>

                                {/* 2. Embeddings */}
                                <div className="p-8 bg-[var(--bg-panel)] rounded-2xl border border-[var(--border-subtle)] hover:border-[var(--border-strong)] transition-colors">
                                    <h3 className="text-xl font-bold mb-1 text-[var(--accent-color)] flex items-center gap-2">
                                        <span className="bg-[var(--accent-light)] w-8 h-8 rounded-full flex items-center justify-center text-sm">2</span>
                                        A Map of Meaning
                                    </h3>
                                    <div className="ml-10">
                                        <h4 className="text-sm font-semibold uppercase tracking-wide text-[var(--text-tertiary)] mb-3">Embeddings (The Meaning)</h4>
                                        <div className="flex flex-col md:flex-row gap-6">
                                            <div className="flex-1">
                                                <p className="text-[var(--text-secondary)] leading-relaxed mb-4">
                                                    A list of random numbers isn't very useful. So, the model converts each token ID into a <strong>Vector</strong>—a long list of coordinates.
                                                </p>
                                                <p className="text-[var(--text-secondary)] leading-relaxed">
                                                    Think of this like plotting words on a giant 3D map. Words with similar meanings (like "Dog" and "Puppy") are placed physically close to each other. This is how the model understands that "King" is to "Man" what "Queen" is to "Woman"—it's just geometry!
                                                </p>
                                            </div>
                                            <div className="shrink-0 flex items-center justify-center text-[var(--text-tertiary)] opacity-50">
                                                <Map size={64} strokeWidth={1} />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* 3. Self-Attention */}
                                <div className="p-8 bg-[var(--bg-panel)] rounded-2xl border border-[var(--border-subtle)] hover:border-[var(--border-strong)] transition-colors">
                                    <h3 className="text-xl font-bold mb-1 text-[var(--accent-color)] flex items-center gap-2">
                                        <span className="bg-[var(--accent-light)] w-8 h-8 rounded-full flex items-center justify-center text-sm">3</span>
                                        Connecting the Dots
                                    </h3>
                                    <div className="ml-10">
                                        <h4 className="text-sm font-semibold uppercase tracking-wide text-[var(--text-tertiary)] mb-3">Self-Attention (The Context)</h4>
                                        <p className="text-[var(--text-secondary)] leading-relaxed mb-4">
                                            This is the <strong>"Transformer" magic</strong>. Words change meaning based on context.
                                        </p>
                                        <div className="bg-[var(--bg-app)] p-4 rounded-lg border border-[var(--border-subtle)] mb-4">
                                            <p className="font-medium text-[var(--text-primary)] mb-2">Example:</p>
                                            <ul className="list-disc pl-5 space-y-1 text-sm text-[var(--text-secondary)]">
                                                <li>"The <strong className="text-[var(--accent-color)]">bank</strong> of the river"</li>
                                                <li>"The <strong className="text-[var(--accent-color)]">bank</strong> of America"</li>
                                            </ul>
                                        </div>
                                        <p className="text-[var(--text-secondary)] leading-relaxed">
                                            Self-Attention allows every word in the sentence to "look at" every other word to figure out what is going on. It helps the model understand that in the sentence <em>"The animal didn't cross the street because <strong>it</strong> was tired,"</em> the word "it" refers to the animal, not the street.
                                        </p>
                                    </div>
                                </div>

                                {/* 4. Probabilities */}
                                <div className="p-8 bg-[var(--bg-panel)] rounded-2xl border border-[var(--border-subtle)] hover:border-[var(--border-strong)] transition-colors">
                                    <h3 className="text-xl font-bold mb-1 text-[var(--accent-color)] flex items-center gap-2">
                                        <span className="bg-[var(--accent-light)] w-8 h-8 rounded-full flex items-center justify-center text-sm">4</span>
                                        Picking the Winner
                                    </h3>
                                    <div className="ml-10">
                                        <h4 className="text-sm font-semibold uppercase tracking-wide text-[var(--text-tertiary)] mb-3">Probabilities (The Output)</h4>
                                        <p className="text-[var(--text-secondary)] leading-relaxed mb-4">
                                            After processing, the model doesn't just give one answer. It produces a <strong>Ranking Board (Logits)</strong> for every single word in its vocabulary. We use a math function called <strong>Softmax</strong> to turn these scores into percentages.
                                        </p>
                                        <div className="flex items-center gap-4 bg-[var(--bg-app)] p-4 rounded-lg border border-[var(--border-subtle)] text-sm mb-4 overflow-x-auto">
                                            <div className="whitespace-nowrap">"The cat sat on the..." <ArrowRight size={14} className="inline mx-1" /></div>
                                            <div className="flex gap-2">
                                                <div className="px-2 py-1 bg-[var(--accent-color)] text-white rounded">Mat (50%)</div>
                                                <div className="px-2 py-1 bg-[var(--bg-element)] rounded text-[var(--text-tertiary)]">Hat (30%)</div>
                                                <div className="px-2 py-1 bg-[var(--bg-element)] rounded text-[var(--text-tertiary)]">Floor (20%)</div>
                                            </div>
                                        </div>
                                        <p className="text-[var(--text-secondary)] leading-relaxed">
                                            Usually, we pick the top score, but sometimes we pick a slightly less likely one to make the text feel more creative.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Section 3: Using the Lab */}
                        <section className="bg-[var(--bg-element)] p-8 rounded-2xl border border-[var(--border-subtle)]">
                            <div className="flex items-center gap-3 mb-6 text-[var(--text-primary)]">
                                <Eye size={32} />
                                <h2 className="text-3xl font-bold">Seeing the Math in Action</h2>
                            </div>
                            <div className="prose text-[var(--text-secondary)] leading-relaxed">
                                <p className="mb-6 text-lg">
                                    This tool lets you pause that split-second process and look under the hood.
                                </p>
                                <div className="grid gap-4 md:grid-cols-3">
                                    <div className="p-4 bg-[var(--bg-app)] rounded-xl border border-[var(--border-subtle)]">
                                        <div className="mb-3 text-[var(--accent-color)]">
                                            <Layout size={24} />
                                        </div>
                                        <h4 className="font-bold text-[var(--text-primary)] mb-2">Navigation (Left)</h4>
                                        <p className="text-sm">Follow the assembly line from raw text to final prediction step-by-step.</p>
                                    </div>
                                    <div className="p-4 bg-[var(--bg-app)] rounded-xl border border-[var(--border-subtle)]">
                                        <div className="mb-3 text-[var(--accent-color)]">
                                            <BarChart2 size={24} />
                                        </div>
                                        <h4 className="font-bold text-[var(--text-primary)] mb-2">Visual Tab</h4>
                                        <p className="text-sm">See the actual "heatmaps" the model uses to make decisions.</p>
                                    </div>
                                    <div className="p-4 bg-[var(--bg-app)] rounded-xl border border-[var(--border-subtle)]">
                                        <div className="mb-3 text-[var(--accent-color)]">
                                            <FileText size={24} />
                                        </div>
                                        <h4 className="font-bold text-[var(--text-primary)] mb-2">Guide Tab</h4>
                                        <p className="text-sm">Switch here if you get lost—it explains exactly what the current step is doing in plain English.</p>
                                    </div>
                                </div>
                            </div>
                        </section>
                    </div>

                    <div className="mt-20 text-center">
                        <Link to="/lab" className="inline-flex items-center gap-2 px-8 py-4 bg-[var(--accent-color)] text-white text-lg rounded-xl font-bold hover:bg-[var(--accent-dark)] transition-colors shadow-lg hover:shadow-xl hover:-translate-y-1 transform">
                            Enter the Lab
                            <ArrowRight size={20} />
                        </Link>
                    </div>
                </div>
            </main>
        </div>
    );
};
