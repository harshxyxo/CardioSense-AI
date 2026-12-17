import React, { useEffect, useState } from 'react';
import apiClient from '../api/client';

type ModelMetrics = {
  status?: string;
  metrics?: {
    roc_auc?: number;
    f1?: number;
  };
};

type PerformanceResponse = {
  models?: Record<string, ModelMetrics>;
};

const pipeline = [
  {
    icon: 'keyboard',
    title: 'Input SMILES',
    description: <>Ingestion of raw chemical notation.<br />Standardized string representation of molecular structure.</>,
  },
  {
    icon: 'join_inner',
    title: 'Molecular Featurization (RDKit)',
    description: <>Converting strings to high-dimensional numerical descriptors.<br />Extraction of key physiochemical properties.</>,
  },
  {
    icon: 'balance',
    title: 'SMOTE Balancing',
    description: <>Addressing class imbalance in underlying training distributions.<br />Synthetic minority over-sampling for robust decision boundaries.</>,
  },
  {
    icon: 'memory',
    title: 'Transformer Encoding',
    description: <>Deep learning sequence modeling via multi-head self-attention.<br />Capturing complex spatial dependencies within the molecule.</>,
    highlight: true,
  },
  {
    icon: 'monitor_heart',
    title: 'Cardiac Toxicity Prediction',
    description: <>Final inference generation via feed-forward dense layers.<br />Binary classification of hERG liability risk.</>,
  },
  {
    icon: 'visibility',
    title: 'Attention Explanation',
    description: <>Atom-level risk mapping for interpretability.<br />Visualizing substructures associated with the prediction.</>,
  },
];

export default function About() {
  const [models, setModels] = useState<Record<string, ModelMetrics> | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiClient.get<PerformanceResponse>('/api/models/performance?split=test')
      .then(({ data }) => {
        if (active) setModels(data.models || {});
      })
      .catch((requestError: Error) => {
        if (active) setError(requestError.message || 'Unable to load model metrics.');
      });
    return () => {
      active = false;
    };
  }, []);

  const testAucs = Object.values(models || {})
    .filter((model) => model.status === 'trained' && typeof model.metrics?.roc_auc === 'number')
    .map((model) => model.metrics!.roc_auc!);
  const testF1s = Object.values(models || {})
    .filter((model) => model.status === 'trained' && typeof model.metrics?.f1 === 'number')
    .map((model) => model.metrics!.f1!);
  const meanAuc = testAucs.length ? testAucs.reduce((sum, value) => sum + value, 0) / testAucs.length : null;
  const meanF1 = testF1s.length ? testF1s.reduce((sum, value) => sum + value, 0) / testF1s.length : null;

  return (
    <div className="relative isolate overflow-hidden bg-surface text-on-surface selection:bg-primary-container selection:text-on-primary-container">
      <div className="pointer-events-none fixed inset-0 z-0 grid-overlay" />
      <div className="pointer-events-none fixed -left-[10%] -top-[10%] z-0 h-[40%] w-[40%] rounded-full bg-primary/5 blur-[120px]" />
      <div className="pointer-events-none fixed -bottom-[10%] -right-[10%] z-0 h-[40%] w-[40%] rounded-full bg-tertiary-container/5 blur-[120px]" />

      <div className="relative z-10 mx-auto w-full max-w-7xl space-y-24 px-6 py-12 md:px-12">
        <section className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="space-y-8 lg:col-span-7 lg:pr-12">
            <div className="inline-flex items-center gap-2 rounded-full border border-outline-variant/30 bg-surface-container-low/50 px-3 py-1">
              <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
              <span className="font-label text-xs font-medium uppercase tracking-widest text-on-surface-variant">Core Architecture</span>
            </div>
            <h1 className="font-headline text-5xl font-extrabold leading-[1.1] tracking-tighter text-on-surface md:text-6xl">
              Predictive Intelligence at the <span className="bg-gradient-to-br from-primary to-primary-container bg-clip-text text-transparent">Molecular Level</span>
            </h1>
            <p className="max-w-2xl font-body text-lg leading-relaxed text-on-surface-variant">
              Our methodology combines molecular featurization and sequence modeling to support research into cardiac toxicity prediction. Random Forest, XGBoost, and Transformer models are evaluated on a scaffold-split test set.
            </p>
            <p className="max-w-2xl rounded-xl border border-primary/20 bg-primary/5 p-4 font-body text-sm leading-relaxed text-on-surface-variant">
              Models are comparable on the scaffold-split test set (approximately 0.82 ROC-AUC); the available evidence does not establish the Transformer as strictly best.
            </p>
          </div>

          <div className="relative lg:col-span-5">
            <div className="group relative flex h-[400px] items-center justify-center overflow-hidden rounded-xl border border-outline-variant/20 bg-surface-container-low p-8 shadow-[0px_20px_40px_rgba(40,223,181,0.08)]">
              <div className="absolute inset-0 bg-gradient-to-br from-surface-container-low/60 to-surface-container-highest/80" />
              <svg aria-label="Decorative molecular network illustration" className="absolute inset-0 h-full w-full opacity-50 transition-transform duration-1000 group-hover:scale-105" role="img" viewBox="0 0 500 400">
                <defs>
                  <radialGradient id="molecule-glow">
                    <stop offset="0%" stopColor="#46f1c5" stopOpacity=".45" />
                    <stop offset="100%" stopColor="#46f1c5" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <circle cx="250" cy="200" r="155" fill="url(#molecule-glow)" />
                <g fill="none" stroke="#46f1c5" strokeOpacity=".65" strokeWidth="2">
                  <path d="M130 182 190 135l68 35 65-42 52 54-27 72-69 27-66-36-66 16z" />
                  <path d="m190 135 23 110m45-75 41 111m24-153 25 126m-165-56 134-35m-68 70 95-51" />
                </g>
                <g fill="#46f1c5">
                  <circle cx="130" cy="182" r="7" /><circle cx="190" cy="135" r="8" />
                  <circle cx="258" cy="170" r="10" /><circle cx="323" cy="128" r="7" />
                  <circle cx="375" cy="182" r="8" /><circle cx="348" cy="254" r="7" />
                  <circle cx="279" cy="281" r="9" /><circle cx="213" cy="245" r="7" />
                  <circle cx="147" cy="261" r="6" />
                </g>
              </svg>
              <div className="absolute inset-0 bg-gradient-to-br from-surface-container-low/20 to-surface-container-highest/70" />
              <span className="absolute left-4 top-4 font-label text-xs uppercase tracking-widest text-primary/80">Target: hERG</span>
              <div aria-hidden="true" className="absolute bottom-4 right-4 flex items-end gap-1">
                <span className="block h-4 w-1 rounded-full bg-primary/40" />
                <span className="block h-6 w-1 rounded-full bg-primary/60" />
                <span className="block h-3 w-1 rounded-full bg-primary/40" />
                <span className="block h-8 w-1 rounded-full bg-primary" />
              </div>
              <span className="material-symbols-outlined relative z-10 text-7xl text-primary/80" data-weight="fill">science</span>
            </div>
          </div>
        </section>

        <section aria-label="Model performance highlights" className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <div className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-outline-variant/10 bg-surface-container-low p-8 md:p-10">
            <div className="absolute right-0 top-0 h-32 w-32 rounded-bl-full bg-primary/5 transition-transform duration-500 group-hover:scale-110" />
            <div className="relative z-10 mb-10 flex items-start justify-between">
              <h2 className="font-headline text-xl font-bold tracking-tight text-on-surface">Mean Test ROC-AUC</h2>
              <span className="material-symbols-outlined text-primary" data-weight="fill">analytics</span>
            </div>
            <div className="relative z-10">
              <div className="mb-2 font-headline text-6xl font-extrabold tracking-tighter text-on-surface md:text-7xl">
                {meanAuc === null ? '—' : meanAuc.toFixed(2)}
              </div>
              <div className="font-label text-sm font-medium uppercase tracking-widest text-primary">Scaffold-split test set</div>
            </div>
          </div>
          <div className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-outline-variant/10 bg-surface-container-low p-8 md:p-10">
            <div className="absolute right-0 top-0 h-32 w-32 rounded-bl-full bg-tertiary/5 transition-transform duration-500 group-hover:scale-110" />
            <div className="relative z-10 mb-10 flex items-start justify-between">
              <h2 className="font-headline text-xl font-bold tracking-tight text-on-surface">Mean Test F1</h2>
              <span className="material-symbols-outlined text-tertiary-fixed-dim" data-weight="fill">troubleshoot</span>
            </div>
            <div className="relative z-10">
              <div className="mb-2 bg-gradient-to-br from-tertiary-fixed to-tertiary bg-clip-text font-headline text-6xl font-extrabold tracking-tighter text-transparent md:text-7xl">
                {meanF1 === null ? '—' : meanF1.toFixed(2)}
              </div>
              <div className="font-label text-sm font-medium uppercase tracking-widest text-tertiary-fixed-dim">Across trained models</div>
            </div>
          </div>
          {error && <p role="alert" className="rounded-lg border border-error/30 bg-error/10 p-4 text-sm text-error md:col-span-2">{error}</p>}
        </section>

        <section aria-labelledby="pipeline-title" className="relative">
          <header className="mb-12">
            <h2 className="mb-4 font-headline text-3xl font-extrabold tracking-tighter text-on-surface md:text-4xl" id="pipeline-title">Inference Pipeline</h2>
            <p className="max-w-2xl font-body text-on-surface-variant">A multi-stage architecture for high-throughput research evaluation.</p>
          </header>
          <div className="relative space-y-12 border-l border-outline-variant/30 pl-6 md:space-y-16 md:pl-12">
            {pipeline.map((step) => (
              <div className="group relative" key={step.title}>
                <div className={`absolute -left-[29px] flex h-6 w-6 items-center justify-center rounded-full border-2 bg-surface transition-colors md:-left-[53px] ${
                  step.highlight ? 'border-primary shadow-[0_0_10px_rgba(70,241,197,0.5)]' : 'border-outline-variant group-hover:border-primary'
                }`}>
                  <span className={`h-2 w-2 rounded-full ${step.highlight ? 'bg-primary' : 'bg-outline-variant group-hover:bg-primary'}`} />
                </div>
                <div className="flex flex-col items-start gap-6 md:flex-row md:items-center md:gap-12">
                  <div className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border shadow-[0px_10px_20px_rgba(0,0,0,0.2)] ${
                    step.highlight ? 'border-primary/30 bg-surface-container-highest' : 'border-outline-variant/20 bg-surface-container-high'
                  }`}>
                    <span className={`material-symbols-outlined text-2xl ${step.highlight ? 'text-primary' : 'text-on-surface-variant'}`} data-weight={step.highlight ? 'fill' : undefined}>{step.icon}</span>
                  </div>
                  <div>
                    <h3 className="mb-2 font-headline text-xl font-bold text-on-surface">{step.title}</h3>
                    <p className="font-body text-sm leading-relaxed text-on-surface-variant">{step.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="architecture-title" className="glass-panel rounded-2xl p-8 md:p-16">
          <div className="mb-10 text-center md:mb-12">
            <h2 className="mb-4 font-headline text-3xl font-extrabold tracking-tight text-on-surface" id="architecture-title">Transformer Block Architecture</h2>
            <p className="font-body text-sm uppercase tracking-widest text-on-surface-variant">Simplified Representation</p>
          </div>
          <div className="mx-auto flex max-w-4xl flex-col items-center justify-center gap-4 md:flex-row md:gap-6">
            <div className="w-full rounded-lg border border-outline-variant/30 bg-surface-container-highest px-6 py-4 text-center md:w-auto">
              <span className="font-label text-sm font-medium text-on-surface">Input Embeddings</span>
            </div>
            <span className="material-symbols-outlined text-outline md:rotate-[-90deg]">arrow_downward</span>
            <div className="relative w-full rounded-lg border border-primary/30 bg-surface-container-low px-6 py-4 text-center shadow-[0_0_15px_rgba(70,241,197,0.1)] md:w-auto">
              <span className="absolute -right-2 -top-2 h-4 w-4 rounded-full bg-primary blur-[2px]" />
              <span className="font-label text-sm font-medium text-primary">Multi-Head Attention</span>
            </div>
            <span className="material-symbols-outlined text-outline md:rotate-[-90deg]">arrow_downward</span>
            <div className="w-full rounded-lg border border-outline-variant/30 bg-surface-container-highest px-6 py-4 text-center md:w-auto">
              <span className="font-label text-sm font-medium text-on-surface">Feed Forward</span>
            </div>
            <span className="material-symbols-outlined text-outline md:rotate-[-90deg]">arrow_downward</span>
            <div className="w-full rounded-lg border border-outline-variant/30 bg-surface-container-highest px-6 py-4 text-center md:w-auto">
              <span className="font-label text-sm font-medium text-on-surface">Output Probabilities</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
