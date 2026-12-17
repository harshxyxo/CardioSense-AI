import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import apiClient from '../api/client';

type DrugPrediction = {
  name: string;
  probability?: number;
  toxicity_label?: string;
  qt_risk_category?: string;
  ic50_nm?: number | null;
};

type InteractionResponse = {
  combined_risk: number;
  risk_level: string;
  alert_message: string;
  matched_rules?: Array<{ id?: string; source?: string }>;
  drug_a: DrugPrediction;
  drug_b: DrugPrediction;
};

type InteractionImageResponse = {
  svg?: string;
};

const defaultSmilesA = 'CCCCCOCC1=C(C=C(C=C1)I)C(=O)C2=CC=C(C=C2)OCCN(CC)CC.Cl';
const defaultSmilesB = 'C1=CC(=C(C=C1F)F)C(CN2C=NC=N2)(CN3C=NC=N3)O';

function percentage(value: number | undefined) {
  return typeof value === 'number' && Number.isFinite(value) ? Math.min(100, Math.max(0, value * 100)) : 0;
}

function formatIc50(value: number | null | undefined) {
  return typeof value === 'number' && Number.isFinite(value) ? `${(value / 1000).toFixed(2)} µM` : 'N/A';
}

function MoleculeThumbnail({ svg, label }: { svg: string; label: string }) {
  return (
    <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-lg border border-outline-variant bg-surface-container-highest p-1 text-primary">
      {svg
        ? <div aria-label={`${label} molecular structure`} className="h-full w-full [&>svg]:h-full [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: svg }} />
        : <span aria-label="Molecular structure preview unavailable" className="material-symbols-outlined text-xl">science</span>}
    </div>
  );
}

export default function Interaction() {
  const location = useLocation();
  const incomingSmiles = typeof location.state?.drugA === 'string' ? location.state.drugA : '';
  const [nameA, setNameA] = useState(location.state?.drugName || (incomingSmiles ? 'Selected compound' : 'Amiodarone'));
  const [smilesA, setSmilesA] = useState(incomingSmiles || defaultSmilesA);
  const [nameB, setNameB] = useState('Fluconazole');
  const [smilesB, setSmilesB] = useState(defaultSmilesB);
  const [imageA, setImageA] = useState('');
  const [imageB, setImageB] = useState('');
  const [result, setResult] = useState<InteractionResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (!smilesA.trim()) {
      setImageA('');
      return () => { active = false; };
    }
    apiClient.post<InteractionImageResponse>('/api/structure/image', { smiles: smilesA })
      .then(({ data }) => {
        if (active) setImageA(typeof data.svg === 'string' && data.svg.includes('<svg') ? data.svg : '');
      })
      .catch(() => {
        if (active) setImageA('');
      });
    return () => { active = false; };
  }, [smilesA]);

  useEffect(() => {
    let active = true;
    if (!smilesB.trim()) {
      setImageB('');
      return () => { active = false; };
    }
    apiClient.post<InteractionImageResponse>('/api/structure/image', { smiles: smilesB })
      .then(({ data }) => {
        if (active) setImageB(typeof data.svg === 'string' && data.svg.includes('<svg') ? data.svg : '');
      })
      .catch(() => {
        if (active) setImageB('');
      });
    return () => { active = false; };
  }, [smilesB]);

  const handleAnalyze = async () => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const { data } = await apiClient.post<InteractionResponse>('/api/interaction', {
        smiles_a: smilesA,
        name_a: nameA,
        smiles_b: smilesB,
        name_b: nameB,
      });
      setResult(data);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Interaction analysis failed.');
    } finally {
      setLoading(false);
    }
  };

  const riskPercent = percentage(result?.combined_risk);
  const riskColor = result?.risk_level === 'HIGH'
    ? 'text-error'
    : result?.risk_level === 'MODERATE' ? 'text-tertiary-fixed-dim' : 'text-primary';
  const riskBorder = result?.risk_level === 'HIGH'
    ? 'border-error/20 bg-error-container/10'
    : result?.risk_level === 'MODERATE' ? 'border-tertiary/20 bg-tertiary/5' : 'border-primary/20 bg-primary/5';
  const qtRisk = [result?.drug_a.qt_risk_category, result?.drug_b.qt_risk_category]
    .filter((value): value is string => Boolean(value))
    .join(' / ') || 'N/A';

  return (
    <div className="micro-grid relative z-10 mx-auto w-full max-w-7xl bg-surface px-6 pb-16 pt-8 text-on-surface md:px-12 md:pt-12">
      <header className="mb-10 md:mb-12">
        <h1 className="mb-2 font-headline text-4xl font-extrabold tracking-tight text-on-surface md:text-5xl">Drug Interaction Modeler</h1>
        <p className="max-w-2xl font-body text-sm text-on-surface-variant md:text-base">
          Analyze polypharmacy cardiac risks by evaluating predicted hERG liability and available interaction rules.
        </p>
      </header>

      <section aria-label="Interaction compounds" className="mb-12 flex flex-col items-center gap-6 lg:mb-16 lg:flex-row lg:gap-8">
        <div className="glass-panel group relative w-full overflow-hidden rounded-xl p-6 lg:w-1/2">
          <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-primary/5 blur-3xl transition-colors group-hover:bg-primary/10" />
          <div className="relative mb-6 flex items-start justify-between">
            <div>
              <h2 className="font-headline text-xl font-bold text-on-surface">Compound A</h2>
              <p className="font-label text-xs uppercase tracking-wider text-outline">Primary Agent</p>
            </div>
            <MoleculeThumbnail svg={imageA} label="Compound A" />
          </div>
          <div className="relative space-y-4">
            <div>
              <label className="mb-1 ml-1 block font-label text-xs text-on-surface-variant" htmlFor="interaction-name-a">Drug Name / ID</label>
              <input id="interaction-name-a" type="text" value={nameA} onChange={(event) => setNameA(event.target.value)} className="w-full rounded-t-lg border-0 border-b-2 border-transparent bg-surface-container-highest px-4 py-3 font-body text-sm text-on-surface transition-colors focus:border-primary focus:outline-none focus:ring-0" />
            </div>
            <div>
              <label className="mb-1 ml-1 block font-label text-xs text-on-surface-variant" htmlFor="interaction-smiles-a">SMILES String</label>
              <textarea id="interaction-smiles-a" rows={3} value={smilesA} onChange={(event) => setSmilesA(event.target.value)} className="w-full resize-none rounded-t-lg border-0 border-b-2 border-transparent bg-surface-container-highest px-4 py-3 font-mono text-xs text-on-surface-variant transition-colors focus:border-primary focus:outline-none focus:ring-0" />
            </div>
          </div>
        </div>

        <div aria-hidden="true" className="z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-outline-variant bg-surface-container shadow-[0_10px_20px_rgba(0,0,0,0.5)] lg:-mx-4">
          <span className="material-symbols-outlined text-xl text-on-surface-variant">add</span>
        </div>

        <div className="glass-panel group relative w-full overflow-hidden rounded-xl p-6 lg:w-1/2">
          <div className="absolute -bottom-10 -left-10 h-32 w-32 rounded-full bg-primary/5 blur-3xl transition-colors group-hover:bg-primary/10" />
          <div className="relative mb-6 flex items-start justify-between">
            <div>
              <h2 className="font-headline text-xl font-bold text-on-surface">Compound B</h2>
              <p className="font-label text-xs uppercase tracking-wider text-outline">Secondary Agent</p>
            </div>
            <MoleculeThumbnail svg={imageB} label="Compound B" />
          </div>
          <div className="relative space-y-4">
            <div>
              <label className="mb-1 ml-1 block font-label text-xs text-on-surface-variant" htmlFor="interaction-name-b">Drug Name / ID</label>
              <input id="interaction-name-b" type="text" value={nameB} onChange={(event) => setNameB(event.target.value)} className="w-full rounded-t-lg border-0 border-b-2 border-transparent bg-surface-container-highest px-4 py-3 font-body text-sm text-on-surface transition-colors focus:border-primary focus:outline-none focus:ring-0" />
            </div>
            <div>
              <label className="mb-1 ml-1 block font-label text-xs text-on-surface-variant" htmlFor="interaction-smiles-b">SMILES String</label>
              <textarea id="interaction-smiles-b" rows={3} value={smilesB} onChange={(event) => setSmilesB(event.target.value)} className="w-full resize-none rounded-t-lg border-0 border-b-2 border-transparent bg-surface-container-highest px-4 py-3 font-mono text-xs text-on-surface-variant transition-colors focus:border-primary focus:outline-none focus:ring-0" />
            </div>
          </div>
        </div>
      </section>

      {error && <p role="alert" className="mb-8 rounded-xl border border-error/30 bg-error/10 p-4 text-sm text-error">{error}</p>}

      {!result && (
        <div className="mb-12 flex justify-center md:mb-16">
          <button type="button" onClick={handleAnalyze} disabled={loading || !smilesA.trim() || !smilesB.trim()} className="flex items-center gap-3 rounded-xl bg-gradient-to-br from-primary to-primary-container px-8 py-4 font-headline text-lg font-extrabold text-on-primary shadow-[0_20px_40px_rgba(40,223,181,0.15)] transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_20px_40px_rgba(40,223,181,0.25)] disabled:cursor-wait disabled:opacity-70 md:px-12">
            <span className={`material-symbols-outlined ${loading ? 'animate-spin' : ''}`} data-weight="fill">{loading ? 'sync' : 'analytics'}</span>
            {loading ? 'Analyzing…' : 'Analyze Interaction'}
          </button>
        </div>
      )}

      {result && (
        <section aria-label="Interaction results" className="space-y-6">
          <div className={`relative flex items-start gap-4 overflow-hidden rounded-xl border p-4 ${
            result.risk_level === 'HIGH' ? 'border-error/20 bg-error-container/10' : result.risk_level === 'MODERATE' ? 'border-tertiary/20 bg-tertiary/5' : 'border-primary/20 bg-primary/5'
          }`}>
            <div className={`absolute left-0 top-0 h-full w-1 ${result.risk_level === 'HIGH' ? 'bg-error' : result.risk_level === 'MODERATE' ? 'bg-tertiary' : 'bg-primary'}`} />
            <span className={`material-symbols-outlined mt-0.5 text-2xl ${riskColor}`}>{result.risk_level === 'HIGH' ? 'warning' : 'info'}</span>
            <div>
              <h2 className={`mb-1 font-headline font-bold ${riskColor}`}>{result.risk_level === 'HIGH' ? 'High Interaction Risk' : `${result.risk_level} Interaction Risk`}</h2>
              <p className="font-body text-sm text-on-surface-variant">{result.alert_message}</p>
              {!!result.matched_rules?.length && <p className="mt-2 font-mono text-xs text-outline">Matched rule{result.matched_rules.length === 1 ? '' : 's'}: {result.matched_rules.map((rule) => rule.id).filter(Boolean).join(', ')}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="glass-panel relative flex flex-col items-center justify-center rounded-xl p-8 lg:col-span-1">
              <div className={`absolute inset-0 scale-75 rounded-full blur-2xl ${result.risk_level === 'HIGH' ? 'bg-error/5' : 'bg-primary/5'}`} />
              <div className="relative z-10 flex flex-col items-center text-center">
                <h3 className="mb-6 font-label text-sm uppercase tracking-widest text-outline">Combined Cardiac Risk</h3>
                <div className="relative mb-4 h-48 w-48">
                  <svg aria-hidden="true" className="-rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" fill="none" r="45" stroke="rgba(59, 74, 68, 0.3)" strokeWidth="8" />
                    <circle className={`transition-all duration-1000 ${riskColor}`} cx="50" cy="50" fill="none" r="45" stroke="currentColor" strokeDasharray="282.7" strokeDashoffset={282.7 - (282.7 * riskPercent / 100)} strokeWidth="8" strokeLinecap="round" />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className={`font-headline text-5xl font-black tracking-tighter ${riskColor}`}>{riskPercent.toFixed(0)}</span>
                    <span className="mt-1 font-label text-xs text-outline">/ 100</span>
                  </div>
                </div>
                <div className={`mt-2 inline-flex items-center gap-2 rounded-full border px-3 py-1.5 ${riskBorder} ${riskColor}`}>
                  <span className={`h-2 w-2 animate-pulse rounded-full ${result.risk_level === 'HIGH' ? 'bg-error' : result.risk_level === 'MODERATE' ? 'bg-tertiary' : 'bg-primary'}`} />
                  <span className="font-headline text-xs font-bold uppercase tracking-wider">{result.risk_level} Risk</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col space-y-6 lg:col-span-2">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div className="glass-panel rounded-xl p-6">
                  <div className="mb-2 flex items-center gap-2">
                    <span className="material-symbols-outlined text-sm text-outline">monitor_heart</span>
                    <h3 className="font-label text-xs uppercase tracking-wider text-outline">Individual QT Risk</h3>
                  </div>
                  <p className="font-headline text-3xl font-bold text-on-surface">{qtRisk}</p>
                  <p className="mt-2 border-t border-outline-variant/30 pt-2 font-body text-xs text-on-surface-variant">Risk categories for A and B; no combined QT interval is returned by the API.</p>
                </div>
                <div className="glass-panel rounded-xl p-6">
                  <div className="mb-2 flex items-center gap-2">
                    <span className="material-symbols-outlined text-sm text-outline">science</span>
                    <h3 className="font-label text-xs uppercase tracking-wider text-outline">Predicted hERG IC50</h3>
                  </div>
                  <p className="font-headline text-xl font-bold text-error sm:text-2xl">{formatIc50(result.drug_a.ic50_nm)} <span className="text-sm text-outline">/</span> {formatIc50(result.drug_b.ic50_nm)}</p>
                  <p className="mt-2 border-t border-outline-variant/30 pt-2 font-body text-xs text-on-surface-variant">Compound A / Compound B; predicted values when available.</p>
                </div>
              </div>

              <div className="glass-panel flex flex-1 flex-col rounded-xl p-6">
                <h3 className="mb-6 font-headline text-sm font-bold text-on-surface">Interaction Impact Differential</h3>
                <div className="flex flex-1 flex-col justify-center space-y-5">
                  {[
                    { label: `${nameA || 'Compound A'} individual risk`, value: percentage(result.drug_a.probability) },
                    { label: `${nameB || 'Compound B'} individual risk`, value: percentage(result.drug_b.probability) },
                  ].map((bar) => (
                    <div key={bar.label}>
                      <div className="mb-1 flex justify-between gap-3 font-label text-xs">
                        <span className="truncate text-on-surface-variant">{bar.label}</span>
                        <span className="text-on-surface">{bar.value.toFixed(0)}%</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-surface-container-highest">
                        <div className="h-full rounded-full bg-secondary-container" style={{ width: `${bar.value}%` }} />
                      </div>
                    </div>
                  ))}
                  <div className="border-t border-outline-variant/30 pt-4">
                    <div className="mb-1 flex justify-between font-label text-xs">
                      <span className={`font-bold ${riskColor}`}>Combined Risk</span>
                      <span className={`font-bold ${riskColor}`}>{riskPercent.toFixed(0)}%</span>
                    </div>
                    <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-surface-container-highest">
                      <div className="h-full bg-secondary-container" style={{ width: `${Math.min(percentage(result.drug_a.probability), riskPercent)}%` }} />
                      <div className={`h-full ${result.risk_level === 'HIGH' ? 'bg-error' : result.risk_level === 'MODERATE' ? 'bg-tertiary' : 'bg-primary'}`} style={{ width: `${Math.max(0, riskPercent - Math.min(percentage(result.drug_a.probability), riskPercent))}%` }} />
                    </div>
                    <p className="mt-2 text-right font-body text-[10px] text-outline">Combined score is derived from the backend’s independent-risk calculation and rule set.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button type="button" onClick={() => setResult(null)} className="rounded-lg border border-outline-variant/30 px-5 py-3 font-headline text-sm font-semibold text-primary transition-colors hover:bg-surface-container-low">Edit Compounds</button>
          </div>
        </section>
      )}
    </div>
  );
}
