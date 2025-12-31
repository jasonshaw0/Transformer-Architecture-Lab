import { useState, useMemo, useEffect } from 'react';

import './index.css';
import type { GPTConfig, TokenState, SimulationState } from './compute/types';
import { initParams } from './compute/Initialization';
import { GPTModel } from './compute/Model';

import { StageController, STAGES } from './components/StageController';
import { TokenStrip } from './components/TokenStrip';
import { VisualizationPane } from './components/VisualizationPane';
import { GuidePane } from './components/GuidePane'; // New Import
import { LabQuickInfo } from './components/LabQuickInfo'; // New Import
import { Layout, FileText } from 'lucide-react'; // Added icons
import { Header } from './components/Header';

// Default Config
const DEFAULT_CONFIG: GPTConfig = {
  n: 6,
  d_k: 16,
  h: 4,
  d_model: 64,
  L: 2,
  V: 20,
  T: 1.0,
  isRoPE: false,
  isFFN: false
};

// Initial Tokens
const DEFAULT_TOKENS: TokenState[] = [
  { id: 2, token: 'The' },
  { id: 5, token: 'cat' },
  { id: 10, token: 'sat' },
  { id: 1, token: 'on' },
  { id: 4, token: 'tea' },
  { id: 8, token: 'mat' },
];

function App() {


  // Tab State
  const [activeTab, setActiveTab] = useState<'lab' | 'guide'>('lab');

  // Model Config State
  const [config] = useState<GPTConfig>(DEFAULT_CONFIG);

  // Model Params
  const params = useMemo(() => {
    return initParams(config, 42);
  }, [config.n, config.d_model, config.L, config.h, config.d_k, config.V]);

  // Input Tokens State
  const [tokens, setTokens] = useState<TokenState[]>(() => {
    const t = [...DEFAULT_TOKENS];
    while (t.length < config.n) t.push({ id: 0, token: 'PAD' });
    return t.slice(0, config.n);
  });

  // Sync tokens with config
  useEffect(() => {
    if (tokens.length !== config.n) {
      const newTokens = [...tokens];
      while (newTokens.length < config.n) newTokens.push({ id: 0, token: 'PAD' });
      setTokens(newTokens.slice(0, config.n));
    }
  }, [config.n, tokens]);

  // Simulation State
  const simulation = useMemo<SimulationState>(() => {
    const model = new GPTModel();
    return model.forward(tokens, params, config);
  }, [tokens, params, config]);

  // UI Control State
  const [stageIdx, setStageIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  // Derived Visuals
  const currentStage = STAGES[stageIdx];



  return (
    <div className="app-shell">
      {/* Header */}
      <Header
        centerContent={
          <div className="flex gap-1 bg-[var(--bg-element)] p-1 rounded-lg border border-[var(--border-subtle)]">
            <button
              onClick={() => setActiveTab('lab')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'lab' ? 'bg-[var(--bg-app)] text-[var(--text-primary)] shadow-sm' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
            >
              <Layout size={16} />
              Lab
            </button>
            <button
              onClick={() => setActiveTab('guide')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'guide' ? 'bg-[var(--bg-app)] text-[var(--text-primary)] shadow-sm' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
            >
              <FileText size={16} />
              Guide
            </button>
          </div>
        }
      />

      {/* Main Layout */}
      <div className="app-layout">

        {/* Left: Nav Rail */}
        <div className="nav-sidebar">
          <div className="p-4 border-b border-[var(--border-subtle)]">
            <h2 className="font-semibold text-accent">{currentStage.label}</h2>
            <p className="text-sm text-secondary mt-1">
              Step {stageIdx + 1}
            </p>
          </div>

          <StageController
            currentStageIdx={stageIdx}
            setStageIdx={setStageIdx}
            isPlaying={isPlaying}
            setIsPlaying={setIsPlaying}
          />

          <div className="mt-auto p-4 border-t border-[var(--border-subtle)] text-xs text-tertiary">
            Config: L={config.L}, h={config.h}, d={config.d_model}
          </div>
        </div>

        {/* Center: Main Viewport */}
        <div className="main-viewport">

          {/* 
          */}


          <div className="scroll-container">
            {activeTab === 'lab' ? (
              <div className="max-w-3xl mx-auto flex flex-col gap-4">
                {/* New Concise Info Banner */}
                <LabQuickInfo stageId={currentStage.id} />

                {/* Token Sequence Display */}
                <TokenStrip
                  tokens={tokens}
                  setTokens={setTokens}
                  configN={config.n}
                />

                {/* Visualization Pane */}
                <VisualizationPane
                  stageIdx={stageIdx}
                  simulation={simulation}
                  tokens={tokens}
                  config={config}
                />
              </div>
            ) : (
              /* Guide / Docs Tab */
              <GuidePane stageId={currentStage.id} />
            )}
          </div>
        </div>

        {/* Right: Inspector */}
        <div className="inspector-sidebar">
          <h3 className="font-semibold mb-4 text-sm uppercase tracking-wide text-tertiary">Inspector</h3>

          {/* Logit Lens - Keep visible as it's a global monitor */}
          <div className="mb-6">
            <h4 className="text-sm font-medium mb-2">Logit Lens</h4>
            <div className="flex flex-col gap-2">
              {Array.from({ length: config.L }).map((_, i) => (
                <div key={i} className="flex items-center gap-2 p-1 hover:bg-[var(--bg-hover)] rounded cursor-pointer transition-colors">
                  <div className="w-6 h-6 rounded bg-[var(--bg-element)] flex items-center justify-center text-xs text-secondary">L{i}</div>
                  <div className="flex-1 h-2 bg-[var(--bg-element)] rounded overflow-hidden">
                    <div className="h-full bg-[var(--accent-color)]" style={{ width: `${30 + Math.random() * 50}%` }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-3 bg-[var(--bg-element)] rounded text-xs font-mono whitespace-pre-wrap overflow-x-auto border border-[var(--border-subtle)]">
            <div>Stage: {stageIdx}</div>
            <div>Logits: [{simulation.logits.rows}x{simulation.logits.cols}]</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
