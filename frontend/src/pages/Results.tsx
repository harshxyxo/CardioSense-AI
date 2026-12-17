import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import apiClient from '../api/client';

type Prediction = {
  analysis_id?: string;
  drug_name?: string;
  smiles?: string;
  drug_smiles?: string;
  model_used?: string;
  toxicity_label?: string;
  confidence_score?: number | null;
  probability?: number | null;
  herg_risk_score?: number | null;
  herg_risk_level?: string | null;
  qt_prolongation_ms?: number | null;
  qt_risk_category?: string | null;
  ic50_nm?: number | null;
  safety_margin?: number | null;
  attention_weights?: number[] | null;
  shap_values?: Array<{ feature?: string; value?: number }> | Record<string, number> | null;
  shap_source?: string;
};

const modelNames: Record<string, string> = {
  rf: 'Random Forest',
  random_forest: 'Random Forest',
  xgboost: 'XGBoost',
  transformer: 'Transformer',
};

function finiteNumber(value: unknown): number | null {
  const parsed = Number(value);
  return value !== null && value !== undefined && Number.isFinite(parsed) ? parsed : null;
}

function downloadBlob(blob: Blob, filename: string) {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

export default function Results() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const analysisId = searchParams.get('id');
  const [prediction, setPrediction] = useState<Prediction | null>(location.state?.prediction || null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [previewSvg, setPreviewSvg] = useState('');
  const [structureUnavailable, setStructureUnavailable] = useState(false);
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    if (prediction) return;
    if (!analysisId) {
      setErrorMsg('No analysis ID provided. Please run a prediction first.');
      return;
    }

    let active = true;
    apiClient.get<Prediction>(`/api/predict/${analysisId}`)
      .then(({ data }) => {
        if (active) setPrediction(data);
      })
      .catch((requestError: Error) => {
        if (active) setErrorMsg(requestError.message || 'Failed to load analysis.');
      });

    return () => {
      active = false;
    };
  }, [prediction, analysisId]);

  const smiles = prediction?.smiles || prediction?.drug_smiles || '';
  const atomScores = prediction?.attention_weights;

  useEffect(() => {
    if (!smiles) return;
    let active = true;
    setPreviewSvg('');
    setStructureUnavailable(false);
    apiClient.post<{ svg?: string }>('/api/structure/image', {
      smiles,
      atom_scores: Array.isArray(atomScores) && atomScores.length ? atomScores : undefined,
    })
      .then(({ data }) => {
        if (!active) return;
        if (typeof data.svg === 'string' && data.svg.includes('<svg')) {
          setPreviewSvg(data.svg);
        } else {
          setStructureUnavailable(true);
        }
      })
      .catch(() => {
        if (active) setStructureUnavailable(true);
      });

    return () => {
      active = false;
    };
  }, [smiles, atomScores]);

  const shapValues = useMemo(() => {
    const raw = prediction?.shap_values;
    if (Array.isArray(raw)) {
      return raw
        .map((item) => ({ feature: String(item.feature || 'Feature'), value: finiteNumber(item.value) }))
        .filter((item): item is { feature: string; value: number } => item.value !== null);
    }
    if (raw && typeof raw === 'object') {
      return Object.entries(raw)
        .map(([feature, value]) => ({ feature, value: finiteNumber(value) }))
        .filter((item): item is { feature: string; value: number } => item.value !== null)
        .sort((a, b) => Math.abs(b.value) - Math.abs(a.value));
    }
    return [];
  }, [prediction?.shap_values]);

  if (errorMsg) {
    return (
      <div className="mx-auto w-full max-w-3xl px-6 py-16">
        <section className="glass-panel rounded-2xl border border-error/30 p-8">
          <h1 className="font-headline text-2xl font-bold text-error">Unable to load analysis</h1>
          <p role="alert" className="mt-3 text-on-surface-variant">{errorMsg}</p>
          <button type="button" onClick={() => navigate('/predict')} className="mt-6 rounded-lg border border-primary/30 bg-surface-container-high px-5 py-3 font-semibold text-primary transition-colors hover:bg-surface-container-highest">
            Go to Molecular Analysis
          </button>
        </section>
      </div>
    );
  }

  if (!prediction) {
    return <p role="status" className="px-8 py-12 text-on-surface-variant">Loading analysis…</p>;
  }

  const confidence = finiteNumber(prediction.confidence_score) ?? finiteNumber(prediction.probability) ?? 0;
  const confidencePercent = Math.min(100, Math.max(0, confidence * 100));
  const strokeDasharray = 282.7;
  const strokeDashoffset = strokeDasharray - (strokeDasharray * confidencePercent) / 100;
  const riskScore = finiteNumber(prediction.herg_risk_score);
  const ic50 = finiteNumber(prediction.ic50_nm);
  const qtMs = finiteNumber(prediction.qt_prolongation_ms);
  const safetyMargin = finiteNumber(prediction.safety_margin);
  const isToxic = prediction.toxicity_label === 'CARDIOTOXIC';
  const modelName = prediction.model_used ? modelNames[prediction.model_used.toLowerCase()] || prediction.model_used : 'N/A';

  const handleDownload = async () => {
    if (!prediction.analysis_id) return;
    try {
      const { data } = await apiClient.get(`/api/predict/${prediction.analysis_id}/pdf`, { responseType: 'blob' });
      downloadBlob(data, `${prediction.analysis_id}.pdf`);
    } catch (requestError) {
      setErrorMsg(requestError instanceof Error ? requestError.message : 'Report download failed.');
    }
  };

  const handleCompare = () => navigate('/interaction', { state: { drugA: smiles, drugName: prediction.drug_name } });
  const handle3D = () => navigate(`/viewer?smiles=${encodeURIComponent(smiles)}`, { state: { smiles } });

  return (
    <div className="relative z-10 mx-auto flex min-h-full w-full max-w-7xl flex-col px-6 py-8 md:px-12 md:py-12">
      <header className="relative z-10 mb-10 flex flex-col justify-between gap-6 md:mb-12 md:flex-row md:items-end">
        <div>
          <button type="button" onClick={() => navigate(-1)} className="mb-6 flex w-max items-center font-label text-sm uppercase tracking-widest text-primary transition-colors hover:text-primary-container">
            <span className="material-symbols-outlined mr-2 text-base">arrow_back</span>
            Back to Workspace
          </button>
          <h1 className="font-headline text-4xl font-extrabold leading-none tracking-[-0.02em] text-inverse-surface md:text-6xl">
            {prediction.drug_name || prediction.analysis_id || 'Analyzed Compound'}
          </h1>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <span className="max-w-full truncate rounded border border-outline-variant/20 bg-surface-container-highest px-3 py-1.5 font-mono text-xs text-on-surface-variant sm:max-w-[36rem]" title={smiles}>SMILES: {smiles || 'N/A'}</span>
            <span className="rounded border border-outline-variant/10 bg-surface-container-high px-3 py-1.5 text-xs font-semibold uppercase tracking-widest text-on-surface-variant">Target: hERG Channel</span>
            <span className="rounded border border-primary/20 bg-primary/5 px-3 py-1.5 text-xs font-semibold text-primary">{modelName}</span>
          </div>
        </div>
        <div className="text-left md:text-right">
          <p className="font-label text-sm uppercase tracking-widest text-on-surface-variant">Analysis ID</p>
          <p className="mt-1 border-b border-primary/30 pb-1 font-mono text-inverse-surface">{prediction.analysis_id || 'Batch result'}</p>
        </div>
      </header>

      <section aria-label="Prediction summary" className="relative z-10 mb-8 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
        <div className="relative flex flex-col items-center justify-center overflow-hidden rounded-[2rem] border-l border-t border-white/5 bg-surface-container-low/80 p-8 shadow-[0px_20px_40px_rgba(40,223,181,0.02)] backdrop-blur-xl lg:col-span-4">
          <div className={`absolute -right-20 -top-20 h-64 w-64 rounded-full blur-[80px] ${isToxic ? 'bg-error/10' : 'bg-primary/10'}`} />
          <div className="relative mb-8 mt-4 h-48 w-48">
            <svg aria-hidden="true" className="-rotate-90" viewBox="0 0 100 100">
              <circle className="text-surface-container-lowest" cx="50" cy="50" fill="none" r="45" stroke="currentColor" strokeWidth="4" />
              <motion.circle
                animate={{ strokeDashoffset }}
                className={isToxic ? 'text-error' : 'text-primary'}
                cx="50"
                cy="50"
                fill="none"
                r="45"
                stroke="currentColor"
                strokeDasharray={strokeDasharray}
                strokeDashoffset={strokeDasharray}
                strokeLinecap="round"
                strokeWidth="4"
                style={{ filter: isToxic ? 'drop-shadow(0px 0px 8px rgba(255,180,171,0.5))' : 'drop-shadow(0px 0px 8px rgba(40,223,181,0.5))' }}
                transition={{ duration: 1.5, ease: 'easeOut' }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={`font-headline text-5xl font-black tracking-tighter ${isToxic ? 'text-error' : 'text-primary'}`}>
                {confidencePercent.toFixed(0)}<span className="text-2xl">%</span>
              </span>
              <span className={`mt-1 font-label text-[10px] uppercase tracking-[0.2em] ${isToxic ? 'text-error/80' : 'text-primary/80'}`}>Confidence</span>
            </div>
          </div>
          <div className={`z-10 flex w-full items-center justify-center gap-3 rounded-full border px-6 py-4 shadow-[0_0_40px_rgba(40,223,181,0.15)] ${
            isToxic ? 'border-error/30 bg-error-container/20 text-error shadow-[0_0_40px_rgba(255,180,171,0.15)]' : 'border-primary/30 bg-primary-container/10 text-primary'
          }`}>
            <span className="material-symbols-outlined text-2xl" data-weight="fill">{isToxic ? 'warning' : 'check_circle'}</span>
            <span className="font-headline text-lg font-bold uppercase tracking-widest">{prediction.toxicity_label || 'N/A'}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:col-span-8 lg:gap-8">
          <div className="flex flex-col justify-between rounded-[1.5rem] border-l border-t border-white/5 bg-surface-container-high/60 p-6 shadow-[0px_10px_20px_rgba(0,0,0,0.2)] backdrop-blur-xl lg:p-8">
            <div className="flex items-start justify-between">
              <span className="flex items-center gap-2 font-label text-xs font-semibold uppercase tracking-widest text-on-surface-variant">
                <span className="material-symbols-outlined text-sm text-error/80">favorite</span> hERG Risk Score
              </span>
              <span className="material-symbols-outlined text-outline-variant">info</span>
            </div>
            <div className="mt-8 flex items-baseline gap-3">
              <span className="font-headline text-5xl font-light tracking-tighter text-inverse-surface">{riskScore === null ? 'N/A' : riskScore.toFixed(2)}</span>
              {prediction.herg_risk_level && <span className="rounded bg-error/10 px-2 py-1 font-label text-sm font-bold uppercase tracking-widest text-error">{prediction.herg_risk_level}</span>}
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-[1.5rem] border-l border-t border-white/5 bg-surface-container-high/60 p-6 shadow-[0px_10px_20px_rgba(0,0,0,0.2)] backdrop-blur-xl lg:p-8">
            <span className="flex items-center gap-2 font-label text-xs font-semibold uppercase tracking-widest text-on-surface-variant">
              <span className="material-symbols-outlined text-sm text-error/80">monitor_heart</span> QT Prolongation Risk
            </span>
            <div className="mt-8 flex items-baseline gap-2">
              {qtMs !== null ? (
                <>
                  <span className="font-headline text-5xl font-light tracking-tighter text-error">+{qtMs.toFixed(0)}</span>
                  <span className="font-label text-sm uppercase tracking-widest text-on-surface-variant">ms</span>
                </>
              ) : (
                <span className="font-headline text-4xl font-semibold tracking-tight text-on-surface">{prediction.qt_risk_category || 'N/A'}</span>
              )}
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-[1.5rem] border-l border-t border-white/5 bg-surface-container-high/60 p-6 shadow-[0px_10px_20px_rgba(0,0,0,0.2)] backdrop-blur-xl lg:p-8">
            <span className="flex items-center gap-2 font-label text-xs font-semibold uppercase tracking-widest text-on-surface-variant">
              <span className="material-symbols-outlined text-sm text-primary/80">science</span> IC50 Estimate
            </span>
            <div className="mt-8 flex items-baseline gap-2">
              <span className="font-headline text-5xl font-light tracking-tighter text-inverse-surface">{ic50 === null ? 'N/A' : ic50.toFixed(1)}</span>
              {ic50 !== null && <span className="font-label text-sm uppercase tracking-widest text-on-surface-variant">nM</span>}
            </div>
          </div>

          <div className="relative flex flex-col justify-between overflow-hidden rounded-[1.5rem] border-l border-t border-white/5 bg-surface-container-high/60 p-6 shadow-[0px_10px_20px_rgba(0,0,0,0.2)] backdrop-blur-xl lg:p-8">
            <span className="relative z-10 flex items-center gap-2 font-label text-xs font-semibold uppercase tracking-widest text-on-surface-variant">
              <span className="material-symbols-outlined text-sm text-error/80">health_and_safety</span> Safety Margin (Cmax)
            </span>
            <div className="relative z-10 mt-8">
              <div className={`mb-3 font-headline text-5xl font-light tracking-tighter ${safetyMargin === null ? 'text-on-surface-variant' : 'text-error'}`}>
                {safetyMargin === null ? 'N/A' : `${safetyMargin.toFixed(2)}×`}
              </div>
              {safetyMargin !== null && (
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-container-lowest">
                  <div className="h-full bg-gradient-to-r from-error-container to-error" style={{ width: `${Math.min(100, Math.max(0, safetyMargin))}%` }} />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Molecular explanation" className="relative z-10 mb-12 grid grid-cols-1 gap-8 xl:grid-cols-2 xl:gap-12">
        <div className="flex flex-col">
          <h2 className="mb-6 flex items-center gap-2 font-headline text-xl font-bold text-inverse-surface">
            <span className="material-symbols-outlined text-primary">view_in_ar</span> Structural Attention Heatmap
          </h2>
          <div className="relative flex min-h-[400px] flex-1 items-center justify-center overflow-hidden rounded-[2rem] border-l border-t border-white/5 bg-surface-container-low/50 p-6 backdrop-blur-xl lg:p-10">
            {previewSvg ? (
              <div
                aria-label="Backend-generated molecular attention heatmap"
                className="relative z-10 h-full min-h-[320px] w-full [&>svg]:mx-auto [&>svg]:h-full [&>svg]:max-h-[360px] [&>svg]:w-full"
                dangerouslySetInnerHTML={{ __html: previewSvg }}
                style={{ transform: `scale(${zoom})`, transition: 'transform 150ms ease-out' }}
              />
            ) : (
              <p role="status" className="max-w-sm text-center text-sm text-on-surface-variant">
                {structureUnavailable ? 'No attention heatmap is available for this compound.' : 'Generating the molecular attention heatmap…'}
              </p>
            )}
            <div className="absolute inset-4 rounded-[1.5rem] bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-surface-dim/20 to-surface-dim/50 pointer-events-none" />
            <div className="absolute bottom-8 right-8 z-20 flex flex-col gap-2">
              <button type="button" aria-label="Zoom in on heatmap" onClick={() => setZoom((value) => Math.min(1.5, value + 0.1))} className="flex h-10 w-10 items-center justify-center rounded-full border border-outline-variant/30 bg-surface-container-highest text-on-surface transition-colors hover:text-primary">
                <span className="material-symbols-outlined text-sm">zoom_in</span>
              </button>
              <button type="button" aria-label="Zoom out on heatmap" onClick={() => setZoom((value) => Math.max(0.7, value - 0.1))} className="flex h-10 w-10 items-center justify-center rounded-full border border-outline-variant/30 bg-surface-container-highest text-on-surface transition-colors hover:text-primary">
                <span className="material-symbols-outlined text-sm">zoom_out</span>
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-col">
          <div className="mb-6 flex items-end justify-between gap-4">
            <h2 className="flex items-center gap-2 font-headline text-xl font-bold text-inverse-surface">
              <span className="material-symbols-outlined text-primary">bar_chart</span> Feature Contributions
            </h2>
            <span className="rounded border border-outline-variant/20 px-2 py-1 font-label text-xs uppercase tracking-widest text-on-surface-variant">SHAP Values</span>
          </div>
          <div className="flex flex-1 flex-col justify-center gap-6 rounded-[2rem] border-l border-t border-white/5 bg-surface-container-low/50 p-6 backdrop-blur-xl lg:gap-8 lg:p-10">
            {shapValues.length ? shapValues.map((item, index) => {
              const maxMagnitude = Math.max(...shapValues.map((value) => Math.abs(value.value)), 1e-6);
              const width = Math.min((Math.abs(item.value) / maxMagnitude) * 85, 100);
              const isNegative = item.value < 0;
              return (
                <div className={`flex items-center gap-3 sm:gap-6 ${index > 2 ? 'mt-2 border-t border-outline-variant/10 pt-5' : ''}`} key={`${item.feature}-${index}`}>
                  <div className="w-24 shrink-0 truncate text-right font-label text-xs font-medium text-on-surface-variant sm:w-40 sm:text-sm" title={item.feature}>{item.feature}</div>
                  <div className="relative h-8 flex-1 overflow-hidden rounded border border-outline-variant/10 bg-surface-container-lowest">
                    <div className={`absolute left-0 top-0 h-full ${isNegative ? 'bg-gradient-to-r from-primary-container/20 to-primary/60' : 'bg-gradient-to-r from-error-container to-error'}`} style={{ width: `${width}%` }} />
                  </div>
                  <div className={`w-14 shrink-0 text-right font-mono text-xs font-bold sm:w-16 sm:text-sm ${isNegative ? 'text-primary' : 'text-error'}`}>
                    {item.value > 0 ? '+' : ''}{item.value.toFixed(2)}
                  </div>
                </div>
              );
            }) : (
              <p className="text-center text-sm text-on-surface-variant">No feature contributions are available for this model.</p>
            )}
            {prediction.shap_source && prediction.shap_source !== 'unavailable' && (
              <p className="text-right font-mono text-[10px] text-outline">Source: {prediction.shap_source}</p>
            )}
          </div>
        </div>
      </section>

      <div className="relative z-10 mt-auto flex flex-wrap items-center gap-4 border-t border-outline-variant/10 pt-8">
        <button type="button" onClick={handleDownload} disabled={!prediction.analysis_id} className="flex items-center gap-3 rounded-lg bg-gradient-to-br from-primary to-primary-container px-6 py-4 font-headline font-bold text-on-primary shadow-[0px_20px_40px_rgba(40,223,181,0.08)] transition-all hover:-translate-y-0.5 hover:shadow-[0px_25px_50px_rgba(40,223,181,0.15)] disabled:cursor-not-allowed disabled:opacity-50 md:px-8">
          <span className="material-symbols-outlined" data-weight="fill">download</span>
          Download Report
        </button>
        <button type="button" onClick={handleCompare} className="ml-auto flex items-center gap-3 rounded-lg border border-outline-variant/30 bg-transparent px-5 py-4 font-headline font-semibold text-primary transition-colors hover:bg-surface-container-low md:ml-0 md:px-6">
          <span className="material-symbols-outlined">compare_arrows</span>
          Compare with Another Drug
        </button>
        <button type="button" onClick={handle3D} className="flex items-center gap-3 rounded-lg border border-outline-variant/30 bg-transparent px-5 py-4 font-headline font-semibold text-primary transition-colors hover:bg-surface-container-low md:px-6">
          <span className="material-symbols-outlined">3d_rotation</span>
          View in 3D
        </button>
      </div>
    </div>
  );
}
