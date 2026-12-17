import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import apiClient from '../api/client';

const PRESETS = [
  { name: 'Aspirin', smiles: 'CC(=O)Oc1ccccc1C(=O)O' },
  { name: 'Metoprolol', smiles: 'CC(C)NCC(O)COc1ccc(CCCOC)cc1' },
  { name: 'Terfenadine', smiles: 'C(C)(C)(C)c1ccc(C(O)CCCN2CCC(C(O)(c3ccccc3)c3ccccc3)CC2)cc1' },
];

export default function Predict() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [smiles, setSmiles] = useState(searchParams.get('smiles') || '');
  const [model, setModel] = useState('transformer');
  const [confidence, setConfidence] = useState(50);
  const [includeHeatmap, setIncludeHeatmap] = useState(true);
  const [generatePdf, setGeneratePdf] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [previewSvg, setPreviewSvg] = useState('');
  const [health, setHealth] = useState<any>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [drawOpen, setDrawOpen] = useState(false);

  React.useEffect(() => {
    apiClient.get('/api/health')
      .then((response) => {
        const models = response.data?.models || {};
        setHealth(response.data);
        setModel(models.transformer ? 'transformer' : models.rf ? 'rf' : 'xgboost');
      })
      .catch(() => {
        setHealth(null);
        setModel('rf');
      });
  }, []);

  React.useEffect(() => {
    if (smiles.trim().length < 2) {
      setPreviewSvg('');
      setPreviewError(null);
      return;
    }
    const timer = setTimeout(() => {
      apiClient
        .post('/api/structure/image', { smiles })
        .then((response) => {
          setPreviewSvg(response.data.svg);
          setPreviewError(null);
        })
        .catch((error) => {
          setPreviewSvg('');
          setPreviewError(error.message);
        });
    }, 500);
    return () => clearTimeout(timer);
  }, [smiles]);

  const handleAnalyze = async () => {
    if (!smiles.trim()) return;
    setIsAnalyzing(true);
    setErrorMsg(null);
    try {
      const { data } = await apiClient.post('/api/predict', {
        smiles,
        model,
        threshold: confidence / 100,
        include_heatmap: includeHeatmap,
      });
      if (generatePdf && data.analysis_id) {
        window.open(`${apiClient.defaults.baseURL}/api/predict/${data.analysis_id}/pdf`, '_blank');
      }
      navigate(`/results?id=${data.analysis_id}`, { state: { prediction: data } });
    } catch (error: any) {
      setErrorMsg(error.message || 'Prediction failed');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const modelOptions = [
    { key: 'transformer', label: 'Transformer (High Accuracy)' },
    { key: 'rf', label: 'Random Forest' },
    { key: 'xgboost', label: 'XGBoost' },
  ];

  return (
    <main className="relative flex-grow bg-surface px-4 py-12 font-body text-on-surface antialiased sm:px-8">
      <div className="pointer-events-none absolute inset-0 opacity-5" style={{ backgroundImage: 'linear-gradient(to right, #3b4a44 1px, transparent 1px), linear-gradient(to bottom, #3b4a44 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
      <div className="relative z-10 mx-auto grid w-full max-w-[1600px] grid-cols-1 items-stretch gap-8 lg:min-h-[650px] lg:grid-cols-[1.5fr_1fr] lg:gap-12">
        <section className="flex h-full flex-col space-y-8">
          <div>
            <h1 className="mb-2 font-headline text-4xl font-extrabold tracking-tight text-white lg:text-5xl">Chemical Input</h1>
            <p className="font-body text-sm text-on-surface-variant">Enter SMILES notation or draw structure for toxicity prediction.</p>
          </div>

          <div className="flex flex-wrap gap-3">
            {PRESETS.map((preset) => (
              <button
                key={preset.name}
                type="button"
                onClick={() => setSmiles(preset.smiles)}
                className="flex items-center gap-2 rounded-full border border-outline-variant/15 bg-surface-container-high px-4 py-2 font-label text-xs text-primary transition-colors hover:bg-surface-container-highest"
              >
                <span className="material-symbols-outlined text-[16px]">science</span>
                {preset.name}
              </button>
            ))}
          </div>

          <div className="group relative flex flex-1 flex-col overflow-hidden rounded-xl border-l border-t border-outline/20 bg-surface-container-low/70 p-6 shadow-[0px_20px_40px_rgba(40,223,181,0.03)] backdrop-blur-[16px]">
            <div className="mb-4 flex items-center justify-between">
              <label htmlFor="smiles-input" className="font-headline text-sm font-semibold uppercase tracking-wide text-inverse-surface">SMILES String</label>
              <button type="button" onClick={() => setDrawOpen((open) => !open)} className="flex items-center gap-1 font-label text-sm text-primary transition-colors hover:text-primary-fixed">
                <span className="material-symbols-outlined text-[18px]">draw</span>
                Draw Structure
              </button>
            </div>
            <div className="relative">
              <div className="absolute bottom-0 left-0 top-0 hidden w-[2px] bg-primary transition-all group-focus-within:block" />
              <textarea
                id="smiles-input"
                value={smiles}
                onChange={(event) => setSmiles(event.target.value)}
                className="h-32 w-full resize-none rounded-lg border-none bg-surface-container-highest p-4 pl-6 font-mono text-sm text-primary-fixed placeholder-outline focus:outline-none focus:ring-0"
                placeholder="Enter SMILES e.g., CC(=O)OC1=CC=CC=C1C(=O)O"
              />
            </div>
            <div className="mt-6">
              <h3 className="mb-3 font-headline text-xs font-semibold uppercase tracking-wide text-on-surface-variant">Molecular Preview</h3>
              {previewError && <p role="alert" className="mb-3 text-sm text-error">Invalid SMILES: {previewError}</p>}
              {drawOpen && (
                <div className="mb-3 h-[260px] overflow-hidden rounded-lg border border-outline-variant/20" aria-label="Expanded molecular structure">
                  {previewSvg ? (
                    <div className="flex h-full w-full items-center justify-center p-4" dangerouslySetInnerHTML={{ __html: previewSvg }} />
                  ) : (
                    <p className="flex h-full items-center justify-center text-sm text-on-surface-variant">Enter a valid SMILES string to draw its structure.</p>
                  )}
                </div>
              )}
              <div className="relative flex h-48 items-center justify-center overflow-hidden rounded-lg border border-outline-variant/15 bg-surface-container-highest">
                <div className="pointer-events-none absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at center, #28dfb5 0%, transparent 60%)' }} />
                {previewSvg ? (
                  <div className="z-10 flex h-full w-full items-center justify-center p-4 opacity-90" dangerouslySetInnerHTML={{ __html: previewSvg }} />
                ) : (
                  <svg className="z-10 fill-none text-primary [stroke:currentColor]" height="120" strokeWidth="2" viewBox="0 0 100 100" width="120">
                    <polygon points="50,10 90,30 90,70 50,90 10,70 10,30" />
                    <line x1="50" x2="50" y1="10" y2="50" />
                    <line x1="10" x2="50" y1="30" y2="50" />
                    <line x1="90" x2="50" y1="30" y2="50" />
                    <circle className="fill-primary" cx="50" cy="50" r="4" />
                    <circle className="fill-primary" cx="50" cy="10" r="4" />
                    <circle className="fill-primary" cx="10" cy="30" r="4" />
                    <circle className="fill-primary" cx="90" cy="30" r="4" />
                  </svg>
                )}
              </div>
            </div>
          </div>
        </section>

        <aside className="flex h-full flex-col">
          <div className="flex h-full flex-grow flex-col justify-between rounded-xl border-l border-t border-outline/20 bg-surface-container-low/70 p-8 shadow-[0px_20px_40px_rgba(40,223,181,0.05)] backdrop-blur-[16px]">
            <div className="space-y-8">
              <h2 className="flex items-center gap-2 border-b border-outline-variant/15 pb-4 font-headline text-2xl font-bold tracking-tight text-white">
                <span className="material-symbols-outlined text-primary">tune</span>
                Analysis Settings
              </h2>
              <div className="space-y-3">
                <label htmlFor="prediction-model" className="block font-headline text-xs font-semibold uppercase tracking-wide text-on-surface-variant">Prediction Model</label>
                <div className="relative">
                  <select
                    id="prediction-model"
                    value={model}
                    onChange={(event) => setModel(event.target.value)}
                    className="w-full cursor-pointer appearance-none rounded-lg border border-primary/40 bg-surface-container-highest p-3 font-body text-sm text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    {modelOptions.map((option) => (
                      <option key={option.key} value={option.key} disabled={health ? !health.models?.[option.key] : false}>
                        {option.label}{health && !health.models?.[option.key] ? ' (not trained)' : ''}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-outline">
                    <span className="material-symbols-outlined">expand_more</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label htmlFor="confidence-threshold" className="font-headline text-xs font-semibold uppercase tracking-wide text-on-surface-variant">Decision Threshold</label>
                  <span className="font-mono text-xs text-primary">{confidence}%</span>
                </div>
                <input
                  id="confidence-threshold"
                  className="h-1 w-full cursor-pointer appearance-none rounded-lg bg-surface-container-highest accent-primary"
                  max="100"
                  min="0"
                  type="range"
                  value={confidence}
                  onChange={(event) => setConfidence(parseInt(event.target.value, 10))}
                />
              </div>

              <div className="space-y-6 border-t border-outline-variant/15 pt-4">
                <label className="group flex cursor-pointer items-center justify-between">
                  <span className="font-body text-sm text-inverse-surface transition-colors group-hover:text-white">Include Attention Heatmap</span>
                  <div className="relative">
                    <input checked={includeHeatmap} className="peer sr-only" type="checkbox" onChange={() => setIncludeHeatmap((enabled) => !enabled)} />
                    <div className="relative h-5 w-10 rounded-full border border-outline-variant/20 bg-surface-container-highest transition-colors after:absolute after:left-[2px] after:top-[2px] after:h-4 after:w-4 after:rounded-full after:bg-on-primary after:transition-all after:content-[''] peer-checked:bg-primary-container peer-checked:after:translate-x-full" />
                  </div>
                </label>
                <label className="group flex cursor-pointer items-center justify-between">
                  <span className="font-body text-sm text-inverse-surface transition-colors group-hover:text-white">Generate PDF Report</span>
                  <div className="relative">
                    <input checked={generatePdf} className="peer sr-only" type="checkbox" onChange={() => setGeneratePdf((enabled) => !enabled)} />
                    <div className="relative h-5 w-10 rounded-full border border-outline-variant/20 bg-surface-container-highest transition-colors after:absolute after:left-[2px] after:top-[2px] after:h-4 after:w-4 after:rounded-full after:bg-outline-variant after:transition-all after:content-[''] peer-checked:bg-primary-container peer-checked:after:translate-x-full peer-checked:after:bg-on-primary" />
                  </div>
                </label>
              </div>
            </div>

            <div className="mt-10">
              {errorMsg && <div role="alert" className="mb-3 rounded-lg border border-error/40 bg-error-container/20 px-4 py-3 text-sm text-error">{errorMsg}</div>}
              <button
                type="button"
                onClick={handleAnalyze}
                disabled={!smiles.trim() || isAnalyzing}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-primary to-primary-container py-4 font-headline text-lg font-bold text-on-primary shadow-[0px_20px_40px_rgba(40,223,181,0.15)] transition-all hover:-translate-y-1 hover:shadow-[0px_20px_40px_rgba(40,223,181,0.25)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isAnalyzing ? (
                  <span className="material-symbols-outlined animate-spin text-[20px]">progress_activity</span>
                ) : (
                  <span className="material-symbols-outlined text-[20px]">analytics</span>
                )}
                Analyze Toxicity
              </button>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
