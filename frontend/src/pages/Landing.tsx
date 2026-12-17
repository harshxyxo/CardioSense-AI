import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/client';

const MOLECULE_IMAGE = '/landing-molecule.png';

function modelDisplayName(model?: string) {
  switch (model?.toLowerCase()) {
    case 'rf':
    case 'random_forest':
    case 'randomforest':
      return 'Random Forest';
    case 'xgboost':
      return 'XGBoost';
    case 'transformer':
      return 'Transformer';
    default:
      return model || 'N/A';
  }
}

export default function Landing() {
  const navigate = useNavigate();
  const [heroPred, setHeroPred] = useState<any>(null);
  const [aboutMetrics, setAboutMetrics] = useState<any>(null);
  const [loadingHero, setLoadingHero] = useState(true);
  const [heroError, setHeroError] = useState<string | null>(null);
  const [health, setHealth] = useState<any>(null);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    apiClient.post('/api/predict', {
      smiles: 'CN(C)CCc1ccc(NS(=O)(=O)c2ccc(NC(=O)c3cnccn3)cc2)cc1',
      model: 'xgboost',
      include_heatmap: false,
    })
      .then((res) => setHeroPred(res.data))
      .catch((error) => setHeroError(error.message))
      .finally(() => setLoadingHero(false));
    apiClient.get('/api/health').then((res) => setHealth(res.data)).catch(() => setHealth(null));
    apiClient.get('/api/about/metrics').then((res) => setAboutMetrics(res.data)).catch(() => {});
  }, []);

  const handleDemo = () => {
    if (heroPred?.analysis_id) {
      navigate(`/results?id=${heroPred.analysis_id}`, { state: { prediction: heroPred } });
    } else {
      navigate('/predict');
    }
  };
  const transformerAvailable = health?.models?.transformer === true;

  return (
    <main className="relative z-10 flex-grow bg-surface-container-lowest pt-32 pb-24 font-body text-on-surface antialiased">
      <div className="pointer-events-none absolute inset-0 z-0 grid-overlay" />
      <section className="relative mx-auto max-w-7xl px-8">
        <div className="grid grid-cols-1 items-center gap-16 lg:grid-cols-2">
          <div className="space-y-8 pr-0 lg:pr-16">
            <h1 className="font-headline text-5xl font-extrabold leading-tight tracking-[-0.02em] text-white md:text-6xl">
              Predict Cardiac Toxicity <br />
              <span className="bg-gradient-to-br from-primary to-primary-container bg-clip-text text-transparent">Before It Happens</span>
            </h1>
            <p className="max-w-xl font-body text-lg leading-relaxed text-on-surface-variant">
              {transformerAvailable
                ? 'Harness the power of Transformer AI and advanced SMOTE balancing to analyze drug molecular structures with atom-level precision.'
                : 'Harness machine-learning models (Random Forest, XGBoost, ChemBERTa) and SMOTE balancing to analyze drug molecular structures.'}
            </p>
            <div className="flex flex-wrap gap-4 pt-4">
              <button
                type="button"
                onClick={() => navigate('/predict')}
                className="rounded-lg bg-gradient-to-br from-primary to-primary-container px-8 py-3 font-headline font-bold text-on-primary shadow-[0px_20px_40px_rgba(40,223,181,0.08)] transition-opacity hover:opacity-90"
              >
                Analyze Drug
              </button>
              <button
                type="button"
                onClick={handleDemo}
                className="rounded-lg border border-outline-variant/15 px-8 py-3 font-headline font-bold text-primary transition-colors hover:bg-surface-container-low"
              >
                View Demo
              </button>
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-0 rounded-full bg-primary/10 blur-[100px]" />
            <div className="relative z-10 rounded-xl border-l border-t border-outline/20 bg-surface-container-low/70 p-8 backdrop-blur-[16px]">
              <div className="mb-6 flex items-center justify-between">
                <span className="font-headline font-bold tracking-tight text-white">Compound Analysis</span>
                <span className="material-symbols-outlined text-primary" data-weight="fill">science</span>
              </div>
              <div className="relative mb-6 h-48 w-full overflow-hidden rounded-lg bg-surface-container-highest">
                <img
                  alt="Molecular structure visualization glowing in neon teal against a dark background, clinical precision"
                  className="h-full w-full object-cover opacity-60 mix-blend-screen"
                  src={MOLECULE_IMAGE}
                  onError={() => setImageError(true)}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-surface-container-highest to-transparent" />
                {imageError && (
                  <p role="status" className="absolute bottom-2 left-2 rounded bg-surface-container-lowest/90 px-2 py-1 text-xs text-error">
                    The Stitch molecule illustration could not be loaded.
                  </p>
                )}
              </div>
              {loadingHero ? (
                <div className="space-y-4" aria-live="polite">
                  <div className="h-5 animate-pulse rounded bg-surface-container-highest" />
                  <div className="h-5 animate-pulse rounded bg-surface-container-highest" />
                  <div className="h-5 animate-pulse rounded bg-surface-container-highest" />
                </div>
              ) : heroError ? (
                <p role="alert" className="text-sm text-error">{heroError}</p>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-outline-variant/15 pb-2">
                    <span className="font-label text-sm text-on-surface-variant">Toxicity Risk Score</span>
                    <span className="font-headline font-bold text-primary">{typeof heroPred?.probability === 'number' ? `${(heroPred.probability * 100).toFixed(1)}%` : 'N/A'}</span>
                  </div>
                  <div className="flex items-center justify-between border-b border-outline-variant/15 pb-2">
                    <span className="font-label text-sm text-on-surface-variant">Confidence Interval</span>
                    <span className="font-headline font-bold text-white">{typeof heroPred?.confidence_score === 'number' ? `${(heroPred.confidence_score * 100).toFixed(1)}%` : 'N/A'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-label text-sm text-on-surface-variant">Analysis Model</span>
                    <span className="font-headline font-bold text-white">{modelDisplayName(heroPred?.model_used)}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-32 max-w-7xl px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {[
            ['memory', 'Transformer AI', 'Utilizing state-of-the-art attention mechanisms to interpret complex chemical sequences and predict binding affinities.'],
            ['balance', 'SMOTE Balancing', 'Advanced synthetic minority over-sampling technique ensures robust model performance even with imbalanced datasets.'],
            ['biotech', 'Atom-Level Explanation', 'Transparent AI decisions. Pinpoint exact functional groups and atomic interactions driving toxicity predictions.'],
          ].map(([icon, title, description]) => (
            <div key={title} className="group relative flex flex-col items-start overflow-hidden rounded-xl border-l border-t border-outline/20 bg-surface-container-low/70 p-8 backdrop-blur-[16px]">
              <div className="absolute -bottom-10 -right-10 h-32 w-32 rounded-full bg-primary/5 blur-[40px] transition-colors group-hover:bg-primary/10" />
              <span className="material-symbols-outlined mb-6 text-4xl text-primary" data-weight="fill">{icon}</span>
              <h3 className="mb-3 font-headline text-xl font-bold text-white">{title}</h3>
              <p className="font-body text-sm leading-relaxed text-on-surface-variant">{description}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
