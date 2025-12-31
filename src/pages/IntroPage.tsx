import { Link } from 'react-router-dom';
import { BookOpen, Activity, ArrowRight, Zap, Sliders, Sigma } from 'lucide-react';
import { Header } from '../components/Header';

export const IntroPage = () => {
    return (
        <div className="flex flex-col min-h-screen bg-[var(--bg-app)] text-[var(--text-primary)] font-sans">
            <Header />

            <main className="flex-1 w-full max-w-5xl mx-auto p-6 md:p-12 mb-20">

                {/* 1. Hero / Header Area */}
                <section className="text-center py-16 md:py-24">
                    <h1 className="intro-hero-title mb-6">
                        Decode the <span>Transformer</span>
                    </h1>
                    <p className="text-2xl md:text-3xl text-[var(--text-secondary)] font-light max-w-3xl mx-auto leading-normal">
                        A fully interactive, real-time visualization of the Generative Pre-trained Transformer. <br className="hidden md:block" />
                        <span className="text-[var(--text-primary)] font-medium">Watch raw math turn into language, step by step.</span>
                    </p>

                    {/* Navigation Buttons */}
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-10">
                        <Link to="/ml-101" className="px-8 py-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-panel)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)] font-bold transition-all flex items-center gap-2">
                            <BookOpen size={20} />
                            Start the Primer
                        </Link>
                        <Link to="/lab" className="px-8 py-3 rounded-xl bg-[var(--accent-color)] text-white hover:bg-[var(--accent-dark)] font-bold transition-all shadow-lg hover:shadow-xl hover:-translate-y-1 flex items-center gap-2">
                            <Activity size={20} />
                            Enter the Lab
                        </Link>
                    </div>
                </section>

                <div className="space-y-24">

                    {/* 2. What is this? */}
                    <section className="text-center max-w-3xl mx-auto">
                        <div className="inline-block px-3 py-1 mb-4 text-xs font-bold tracking-wider text-[var(--accent-color)] uppercase bg-[var(--accent-light)] rounded-full border border-[var(--accent-light)]">
                            The Elevator Pitch
                        </div>
                        <h2 className="text-4xl font-bold mb-6">Not just a tutorial. A simulation.</h2>
                        <p className="text-lg text-[var(--text-secondary)] leading-relaxed">
                            Most resources explain AI with static diagrams. <strong>Arch Lab</strong> is a live signal-processing engine running in your browser.
                            It allows you to inspect, modify, and 'break' a tiny GPT model to understand the mechanical principles of Large Language Models.
                            <br /><br />
                            <span className="italic">No Python required—just curiosity.</span>
                        </p>
                    </section>

                    {/* 3. What to Expect */}
                    <section>
                        <div className="text-center mb-12">
                            <h2 className="text-3xl font-bold">What to Expect</h2>
                        </div>

                        <div className="grid md:grid-cols-3 gap-8">
                            {/* Feature A */}
                            <div className="p-6 bg-[var(--bg-panel)] rounded-2xl border border-[var(--border-subtle)] hover:shadow-md transition-all">
                                <div className="w-12 h-12 bg-[var(--accent-light)] text-[var(--accent-color)] rounded-xl flex items-center justify-center mb-4">
                                    <Zap size={24} />
                                </div>
                                <h3 className="text-xl font-bold mb-3">Live Visualization</h3>
                                <p className="text-[var(--text-secondary)] leading-relaxed text-sm">
                                    <strong>Don't just read about attention—see it.</strong> Watch the attention heads light up in real-time as the model processes your input.
                                </p>
                            </div>
                            {/* Feature B */}
                            <div className="p-6 bg-[var(--bg-panel)] rounded-2xl border border-[var(--border-subtle)] hover:shadow-md transition-all">
                                <div className="w-12 h-12 bg-[var(--accent-light)] text-[var(--accent-color)] rounded-xl flex items-center justify-center mb-4">
                                    <Sliders size={24} />
                                </div>
                                <h3 className="text-xl font-bold mb-3">Interactive Control</h3>
                                <p className="text-[var(--text-secondary)] leading-relaxed text-sm">
                                    <strong>You are in the driver's seat.</strong> Edit the input tokens and scrub through the steps to see how the model responds to your changes instantly.
                                </p>
                            </div>
                            {/* Feature C */}
                            <div className="p-6 bg-[var(--bg-panel)] rounded-2xl border border-[var(--border-subtle)] hover:shadow-md transition-all">
                                <div className="w-12 h-12 bg-[var(--accent-light)] text-[var(--accent-color)] rounded-xl flex items-center justify-center mb-4">
                                    <Sigma size={24} />
                                </div>
                                <h3 className="text-xl font-bold mb-3">The Math Behind the Magic</h3>
                                <p className="text-[var(--text-secondary)] leading-relaxed text-sm">
                                    <strong>We strip away the abstraction.</strong> Access the exact matrix multiplications driving the simulation with a simple toggle, bridging the gap between theory and execution.
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* 4. Who is this for? */}
                    <section className="bg-[var(--bg-element)] rounded-3xl p-8 md:p-12 text-center md:text-left flex flex-col md:flex-row items-center gap-8 border border-[var(--border-subtle)]">
                        <div className="flex-1">
                            <h2 className="text-3xl font-bold mb-4">Who is this for?</h2>
                            <p className="text-lg text-[var(--text-secondary)] leading-relaxed">
                                Built for engineers, students, and curious minds who want to understand LLMs at the component level.
                                Whether you're debugging your first Transformer or just want to see how <code className="bg-[var(--bg-app)] px-2 py-1 rounded text-sm font-mono border border-[var(--border-strong)]">Q × K^T</code> works,
                                this Lab is for you.
                            </p>
                        </div>
                        <div className="shrink-0">
                            <Link to="/ml-101" className="inline-flex items-center gap-2 font-bold text-[var(--accent-color)] hover:underline text-lg">
                                Read the Primer First <ArrowRight size={20} />
                            </Link>
                        </div>
                    </section>
                </div>

                {/* 5. Footer */}
                <footer className="mt-24 pt-8 border-t border-[var(--border-subtle)] text-center text-[var(--text-tertiary)] text-sm leading-relaxed">
                    <p>
                        Based on the architecture defined in <em>Attention Is All You Need</em> (Vaswani et al., 2017) and modern GPT decoder-only variants.
                        <br />Runs locally in your browser via WebGL/WASM.
                    </p>
                </footer>

            </main>
        </div>
    );
};
