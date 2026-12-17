import React, { useEffect, useState } from 'react';
import { Pie, PieChart, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis, ZAxis } from 'recharts';
import { Link } from 'react-router-dom';
import apiClient from '../api/client';

type Method = 'SMOTE' | 'BorderlineSMOTE' | 'ADASYN';

function percentage(part: number, total: number) {
  return total > 0 ? ((part / total) * 100).toFixed(1) : '0.0';
}

function scatterPoints(points: any) {
  if (!Array.isArray(points)) return [];
  return points.flatMap((point: any) => {
    const x = Array.isArray(point) ? Number(point[0]) : Number(point?.x);
    const y = Array.isArray(point) ? Number(point[1]) : Number(point?.y);
    return Number.isFinite(x) && Number.isFinite(y) ? [{ x, y }] : [];
  });
}

export default function Smote() {
  const [data, setData] = useState<any>(null);
  const [method, setMethod] = useState<Method>('SMOTE');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setErrorMsg(null);
    setData(null);
    setIsLoading(true);
    apiClient.get('/api/smote-data', { params: { method } })
      .then((response) => {
        if (active) setData(response.data);
      })
      .catch((error) => {
        if (active) setErrorMsg(error.message || 'Failed to load SMOTE data');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [method]);

  if (errorMsg) return <div role="alert" className="m-8 rounded-xl border border-error/40 bg-error-container/20 p-6 font-body text-error">{errorMsg}</div>;
  if (isLoading || !data) return <div role="status" className="p-8 font-body text-on-surface-variant">Loading balancing data...</div>;

  const before = data.before_counts ?? data.counts_before ?? data.before ?? {};
  const after = data.after_counts ?? data.counts_after ?? data.after ?? {};
  const minorityClass = String(data.minority_class || 'safe').toLowerCase();
  const minorityClassLabel = minorityClass.charAt(0).toUpperCase() + minorityClass.slice(1);
  const majorityClass = String(data.majority_class || (minorityClass === 'safe' ? 'toxic' : 'safe')).toLowerCase();
  const beforeSafe = Number(before.safe ?? 0);
  const beforeToxic = Number(before.toxic ?? 0);
  const beforeTotal = Number(before.total ?? beforeSafe + beforeToxic);
  const afterSafe = Number(after.safe ?? 0);
  const afterToxic = Number(after.toxic ?? after.toxic_augmented ?? 0);
  const afterTotal = Number(after.total ?? afterSafe + afterToxic);
  const beforeToxicPct = Number(percentage(beforeToxic, beforeTotal));
  const afterMinority = minorityClass === 'safe' ? afterSafe : afterToxic;
  const afterMajority = majorityClass === 'safe' ? afterSafe : afterToxic;
  const afterMinorityPct = Number(percentage(afterMinority, afterTotal));
  const safeData = scatterPoints(data.original_safe);
  const toxicData = scatterPoints(data.original_toxic);
  const syntheticData = scatterPoints(data.synthetic_safe);
  const methods: { value: Method; label: string }[] = [
    { value: 'SMOTE', label: 'SMOTE' },
    { value: 'BorderlineSMOTE', label: 'Borderline' },
    { value: 'ADASYN', label: 'ADASYN' },
  ];
  const renderCustomTooltip = ({ active, payload }: any) => {
    if (!active || !payload?.length) return null;
    const item = payload[0];
    return (
      <div className="z-50 rounded border border-outline-variant/30 bg-surface-container-highest p-2 text-xs">
        <p className="text-on-surface">{item.name}</p>
        <p className="text-on-surface-variant">Count: {Number(item.value).toLocaleString()}</p>
      </div>
    );
  };
  const scatterTooltip = ({ active, payload }: any) => {
    const point = payload?.[0]?.payload;
    if (!active || !point) return null;
    return <div className="rounded border border-outline-variant/30 bg-surface-container-highest p-2 text-xs text-on-surface">[{point.x.toFixed(2)}, {point.y.toFixed(2)}]</div>;
  };

  return (
    <div className="relative z-10 flex min-w-0 flex-1 flex-col p-8 lg:p-12">
      <header className="mb-12 border-b border-outline-variant/20 pb-4">
        <h1 className="mb-2 font-headline text-4xl font-bold tracking-tight text-white">Synthetic Minority Over-sampling</h1>
        <p className="max-w-2xl font-body text-lg text-on-surface-variant">Balancing cardiovascular toxicity datasets to mitigate predictive model bias.</p>
      </header>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        <div className="flex flex-col gap-6 lg:col-span-3">
          <div className="glass-panel primary-glow rounded-xl p-6">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="font-headline text-lg font-semibold text-on-surface">Before SMOTE</h2>
              <span className="rounded-full bg-surface-container-highest px-2.5 py-1 text-xs font-medium text-outline">Imbalanced</span>
            </div>
            <div className="relative mx-auto mb-8 flex h-48 w-48 items-center justify-center">
              <svg className="-rotate-90" viewBox="0 0 100 100" aria-label={`${beforeToxicPct}% toxic before balancing`}>
                <circle cx="50" cy="50" r="40" fill="transparent" stroke="#2b3040" strokeWidth="12" />
                <circle className="transition-all duration-1000" cx="50" cy="50" r="40" fill="transparent" stroke="#ffb4ab" strokeDasharray="251.2" strokeDashoffset={251.2 * (1 - beforeToxicPct / 100)} strokeWidth="12" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-headline text-2xl font-bold text-white">{beforeToxicPct.toFixed(1)}%</span>
                <span className="text-xs font-medium text-error">Toxic</span>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-lg border border-outline-variant/10 bg-surface-container-highest/50 p-3">
                <span className="text-sm text-on-surface-variant">Total Samples</span>
                <span className="font-headline font-semibold text-white">{beforeTotal.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-outline-variant/10 bg-surface-container-highest/50 p-3">
                <div className="flex items-center gap-2"><div className="h-2 w-2 rounded-full bg-inverse-on-surface" /><span className="text-sm text-on-surface-variant">Safe</span></div>
                <span className="font-headline font-semibold text-white">{beforeSafe.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-outline-variant/10 bg-surface-container-highest/50 p-3">
                <div className="flex items-center gap-2"><div className="h-2 w-2 rounded-full bg-error" /><span className="text-sm text-on-surface-variant">Toxic</span></div>
                <span className="font-headline font-semibold text-error">{beforeToxic.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-6 lg:col-span-6">
          <div className="glass-panel relative flex h-full flex-col overflow-hidden rounded-xl p-6">
            <div className="relative z-10 mb-6 flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-headline text-lg font-semibold text-on-surface">2D PCA Reduction</h2>
              <div className="flex rounded-lg border border-outline-variant/20 bg-surface-container-highest p-1">
                {methods.map(({ value, label }) => (
                  <button key={value} type="button" onClick={() => setMethod(value)} aria-pressed={method === value} className={`rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${method === value ? 'bg-primary/10 text-primary' : 'text-on-surface-variant hover:text-on-surface'}`}>
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div className="relative mt-4 flex min-h-[400px] flex-1 items-center justify-center overflow-hidden rounded-lg border border-outline-variant/10 bg-surface-container-lowest/50 p-2">
              <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#2b3040_1px,transparent_1px),linear-gradient(to_bottom,#2b3040_1px,transparent_1px)] bg-[size:40px_40px] opacity-20" />
              {safeData.length + toxicData.length + syntheticData.length > 0 ? (
                <ResponsiveContainer width="100%" height={360}>
                  <ScatterChart margin={{ top: 10, right: 10, bottom: 30, left: 10 }}>
                    <XAxis type="number" dataKey="x" name="PC1" domain={['auto', 'auto']} tickFormatter={(value) => Number(value).toFixed(2)} label={{ value: 'Principal Component 1', position: 'insideBottom', offset: -15, fill: '#8892a4', fontSize: 11 }} tick={{ fill: '#8892a4', fontSize: 10 }} />
                    <YAxis type="number" dataKey="y" name="PC2" domain={['auto', 'auto']} tickFormatter={(value) => Number(value).toFixed(2)} label={{ value: 'Principal Component 2', angle: -90, position: 'insideLeft', fill: '#8892a4', fontSize: 11 }} tick={{ fill: '#8892a4', fontSize: 10 }} />
                    <ZAxis range={[20, 20]} />
                    <Tooltip cursor={{ strokeDasharray: '3 3' }} content={scatterTooltip} />
                    <Scatter name="Original Safe" data={safeData} fill="#4a9eff" opacity={0.7} />
                    <Scatter name="Original Toxic" data={toxicData} fill="#ff4757" opacity={0.9} />
                    <Scatter name={`Synthetic ${minorityClassLabel}`} data={syntheticData} fill="#ffa502" opacity={0.8} />
                  </ScatterChart>
                </ResponsiveContainer>
              ) : (
                <p className="relative text-sm text-on-surface-variant">PCA points are unavailable for this balancing method.</p>
              )}
            </div>
            <div className="mt-6 flex flex-wrap justify-center gap-6">
              <div className="flex items-center gap-2"><div className="h-2.5 w-2.5 rounded-full bg-inverse-on-surface" /><span className="text-xs font-medium text-on-surface-variant">Original Safe</span></div>
              <div className="flex items-center gap-2"><div className="h-2.5 w-2.5 rounded-full bg-error" /><span className="text-xs font-medium text-on-surface-variant">Original Toxic</span></div>
              <div className="flex items-center gap-2"><div className="h-2.5 w-2.5 rounded-full border-2 border-tertiary-container bg-transparent" /><span className="text-xs font-medium text-on-surface-variant">Synthetic {minorityClassLabel}</span></div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-6 lg:col-span-3">
          <div className="glass-panel primary-glow relative overflow-hidden rounded-xl p-6">
            <div className="pointer-events-none absolute -right-24 -top-24 h-48 w-48 rounded-full bg-primary/10 blur-3xl" />
            <div className="relative z-10 mb-6 flex items-center justify-between">
              <h2 className="font-headline text-lg font-semibold text-primary">After SMOTE</h2>
              <span className="rounded-full border border-primary/20 bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">Balanced</span>
            </div>
            <div className="relative mx-auto mb-8 flex h-48 w-48 items-center justify-center">
              <svg className="drop-shadow-[0_0_15px_rgba(70,241,197,0.2)] -rotate-90" viewBox="0 0 100 100" aria-label={`${afterMinorityPct}% minority class after balancing`}>
                <circle cx="50" cy="50" r="40" fill="transparent" stroke="#2b3040" strokeWidth="12" />
                <circle className="transition-all duration-1000" cx="50" cy="50" r="40" fill="transparent" stroke="url(#smote-primary-gradient)" strokeDasharray="251.2" strokeDashoffset={251.2 * (1 - afterMinorityPct / 100)} strokeWidth="12" />
                <defs>
                  <linearGradient id="smote-primary-gradient" x1="0%" x2="100%" y1="0%" y2="100%">
                    <stop offset="0%" stopColor="#46f1c5" />
                    <stop offset="100%" stopColor="#00d4aa" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-headline text-2xl font-bold text-primary">{afterMinorityPct.toFixed(1)}%</span>
                <span className="text-xs font-medium text-primary-container">{minorityClassLabel} distribution</span>
              </div>
            </div>
            <div className="relative z-10 space-y-4">
              <div className="flex items-center justify-between rounded-lg border border-primary/20 bg-surface-container-highest/80 p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
                <span className="text-sm text-on-surface-variant">Total Samples</span>
                <span className="font-headline font-semibold text-white">{afterTotal.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-outline-variant/20 bg-surface-container-highest/80 p-3">
                <div className="flex items-center gap-2"><div className="h-2 w-2 rounded-full bg-inverse-on-surface" /><span className="text-sm capitalize text-on-surface-variant">{majorityClass}</span></div>
                <span className="font-headline font-semibold text-white">{afterMajority.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-primary/20 bg-gradient-to-r from-surface-container-highest to-primary/5 p-3">
                <div className="flex items-center gap-2"><div className="h-2 w-2 rounded-full bg-primary shadow-[0_0_8px_rgba(70,241,197,0.8)]" /><span className="text-sm text-primary">{minorityClassLabel} (Augmented)</span></div>
                <span className="font-headline font-semibold text-primary">{afterMinority.toLocaleString()}</span>
              </div>
            </div>
          </div>

          <Link to={`/dashboard/performance?variant=${encodeURIComponent(method)}`} className="group glass-panel flex items-center justify-between rounded-xl border border-outline-variant/30 p-5 transition-colors hover:bg-surface-container-high">
            <div>
              <h3 className="font-headline text-sm font-semibold text-white transition-colors group-hover:text-primary">Apply Model Training</h3>
              <p className="mt-1 text-xs text-outline">Use balanced dataset</p>
            </div>
            <span className="material-symbols-outlined text-outline transition duration-200 group-hover:translate-x-1 group-hover:text-primary">arrow_forward</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
