import React, { useEffect, useMemo, useState } from 'react';
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useSearchParams } from 'react-router-dom';
import apiClient from '../api/client';

type Split = 'train' | 'test' | 'cv';
type Variant = 'none' | 'SMOTE' | 'BorderlineSMOTE' | 'ADASYN';

const MODEL_CARDS = [
  { id: 'transformer', label: 'Transformer', icon: 'memory' },
  { id: 'xgboost', label: 'XGBoost', icon: 'account_tree' },
  { id: 'rf', label: 'Random Forest', icon: 'park' },
];
const METRICS = [
  ['accuracy', 'Accuracy'],
  ['roc_auc', 'ROC-AUC'],
  ['f1', 'F1 Score'],
  ['precision', 'Precision'],
  ['recall', 'Recall'],
];
const VARIANTS: Variant[] = ['none', 'SMOTE', 'BorderlineSMOTE', 'ADASYN'];

function getModelMetrics(payload: any, id: string) {
  const model = payload?.models?.[id];
  return model?.status === 'trained' && model.metrics && typeof model.metrics === 'object'
    ? model.metrics
    : {};
}

function getRocPoints(metrics: any): { fpr: number; tpr: number }[] {
  const fpr = Array.isArray(metrics?.roc_curve?.fpr) ? metrics.roc_curve.fpr : [];
  const tpr = Array.isArray(metrics?.roc_curve?.tpr) ? metrics.roc_curve.tpr : [];
  return fpr.flatMap((x: number, index: number) => (
    Number.isFinite(x) && Number.isFinite(tpr[index]) ? [{ fpr: x, tpr: tpr[index] }] : []
  ));
}

function getWinningModel(payload: any) {
  const ranked = MODEL_CARDS
    .map(({ id }) => ({ id, auc: getModelMetrics(payload, id).roc_auc }))
    .filter((model) => typeof model.auc === 'number' && Number.isFinite(model.auc))
    .sort((a, b) => b.auc - a.auc);

  if (ranked.length < 2) return { id: null, comparable: true };
  const gap = ranked[0].auc - ranked[1].auc;
  return gap > 0.005
    ? { id: ranked[0].id, comparable: false }
    : { id: null, comparable: true };
}

function interpolate(points: { fpr: number; tpr: number }[], x: number) {
  if (!points.length) return undefined;
  if (x <= points[0].fpr) return points[0].tpr;
  for (let index = 1; index < points.length; index += 1) {
    const right = points[index];
    if (x <= right.fpr) {
      const left = points[index - 1];
      const width = right.fpr - left.fpr;
      if (width === 0) return right.tpr;
      return left.tpr + ((x - left.fpr) / width) * (right.tpr - left.tpr);
    }
  }
  return points[points.length - 1].tpr;
}

export default function Performance() {
  const [data, setData] = useState<any>(null);
  const [testData, setTestData] = useState<any>(null);
  const [split, setSplit] = useState<Split>('test');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [cvAvailability, setCvAvailability] = useState<Record<string, boolean>>({});
  const [params] = useSearchParams();
  const variantParam = params.get('variant');
  const [variant, setVariant] = useState<Variant>(
    VARIANTS.includes(variantParam as Variant) ? variantParam as Variant : 'none',
  );

  useEffect(() => {
    let active = true;
    setErrorMsg(null);
    setIsLoading(true);
    setData(null);

    const getMetrics = (requestedSplit: Split) => apiClient.get('/api/models/performance', {
      params: { split: requestedSplit, variant },
    });

    const loadMetrics = async () => {
      try {
        if (split === 'test') {
          const response = await getMetrics('test');
          if (!active) return;
          setData(response.data);
          setTestData(response.data);
          setCvAvailability({});
          return;
        }

        const [selectedResponse, testResponse] = await Promise.all([
          getMetrics(split),
          getMetrics('test'),
        ]);
        if (!active) return;

        setData(selectedResponse.data);
        setTestData(testResponse.data);
        if (split === 'cv') {
          const availability: Record<string, boolean> = {};
          MODEL_CARDS.forEach(({ id }) => {
            const cvMetrics = getModelMetrics(selectedResponse.data, id);
            const testMetrics = getModelMetrics(testResponse.data, id);
            availability[id] = Object.keys(cvMetrics).length > 0
              && JSON.stringify(cvMetrics) !== JSON.stringify(testMetrics);
          });
          setCvAvailability(availability);
        } else {
          setCvAvailability({});
        }
      } catch (error: any) {
        if (active) setErrorMsg(error.message || 'Failed to load performance metrics');
      } finally {
        if (active) setIsLoading(false);
      }
    };

    loadMetrics();
    return () => {
      active = false;
    };
  }, [split, variant]);

  const winningModel = useMemo(() => getWinningModel(testData), [testData]);
  const metricsFor = (id: string) => {
    if (split === 'cv' && !cvAvailability[id]) return {};
    return getModelMetrics(data, id);
  };
  const formatMetric = (metrics: any, key: string) => (
    typeof metrics?.[key] === 'number' && Number.isFinite(metrics[key])
      ? metrics[key].toFixed(4)
      : split === 'cv' ? 'N/A' : '—'
  );
  const visibleMetrics = Object.fromEntries(MODEL_CARDS.map(({ id }) => [id, metricsFor(id)]));
  const rocByModel = Object.fromEntries(MODEL_CARDS.map(({ id }) => [id, getRocPoints(visibleMetrics[id])]));
  const chartData = useMemo(() => {
    const xs = Array.from(new Set(MODEL_CARDS.flatMap(({ id }) => rocByModel[id].map((point: { fpr: number }) => point.fpr))))
      .sort((a: number, b: number) => a - b);
    return xs.map((fpr) => {
      const point: Record<string, number | undefined> = { fpr, baseline: fpr };
      MODEL_CARDS.forEach(({ id }) => {
        point[id] = interpolate(rocByModel[id], fpr);
      });
      return point;
    });
  }, [rocByModel]);

  if (errorMsg) {
    return <div role="alert" className="m-8 rounded-xl border border-error/40 bg-error-container/20 p-6 text-error">{errorMsg}</div>;
  }
  if (isLoading || !data) {
    return <div role="status" className="p-8 font-body text-on-surface-variant">Loading performance metrics...</div>;
  }

  return (
    <div className="relative z-10 flex min-h-screen flex-1 flex-col">
      <div className="flex w-full max-w-7xl flex-1 flex-col gap-10 px-4 pb-24 pt-24 mx-auto md:px-12">
        <div className="flex flex-col items-start justify-between gap-6 border-b border-outline-variant/20 pb-4 md:flex-row md:items-end">
          <div>
            <p className="mb-2 flex items-center gap-2 font-label text-xs uppercase tracking-widest text-primary">
              <span className="inline-block h-2 w-2 rounded-full bg-primary" />
              CardioSense AI
            </p>
            <h1 className="font-headline text-3xl font-extrabold tracking-tight text-on-surface md:text-4xl">Model Performance</h1>
          </div>
          <div className="flex gap-1 rounded-lg border border-outline-variant/10 bg-surface-container-low p-1">
            {([
              ['train', 'Training Metrics'],
              ['test', 'Test Metrics'],
              ['cv', 'Cross-Validation'],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setSplit(key)}
                aria-pressed={split === key}
                className={`rounded px-4 py-2 text-sm font-label transition-colors ${split === key
                  ? 'border border-outline-variant/20 bg-surface-container-high font-bold text-on-surface shadow-[0px_4px_10px_rgba(40,223,181,0.05)]'
                  : 'text-on-surface-variant hover:text-on-surface'}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3">
          <label htmlFor="performance-variant" className="font-label text-xs text-on-surface-variant">Variant</label>
          <select
            id="performance-variant"
            value={variant}
            onChange={(event) => setVariant(event.target.value as Variant)}
            className="rounded-lg border border-primary/50 bg-surface-container-highest px-3 py-2 font-body text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="none">Best by validation</option>
            <option value="SMOTE">SMOTE</option>
            <option value="BorderlineSMOTE">BorderlineSMOTE</option>
            <option value="ADASYN">ADASYN</option>
          </select>
        </div>

        <section className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {MODEL_CARDS.map(({ id, label, icon }) => {
            const metrics = visibleMetrics[id];
            const highlighted = id === 'transformer';
            const cardClasses = highlighted
              ? 'border-primary/30 shadow-[0px_20px_40px_rgba(40,223,181,0.08)]'
              : 'border-outline-variant/20';
            const titleClasses = highlighted ? 'text-on-surface' : 'text-on-surface-variant';
            const metricTextClasses = highlighted ? 'text-primary' : 'text-on-surface-variant';
            return (
              <div key={id} className={`group relative overflow-hidden rounded-xl border-l border-t bg-surface-container-low/70 p-6 backdrop-blur-md ${cardClasses}`}>
                {highlighted && <div className="pointer-events-none absolute -mr-10 -mt-10 right-0 top-0 h-32 w-32 rounded-full bg-primary/10 blur-2xl" />}
                <div className="relative z-10 mb-6 flex items-start justify-between">
                  <div>
                    {winningModel.id === id
                      ? (
                        <div className="mb-3 inline-flex items-center gap-1.5 rounded border border-primary/20 bg-primary/10 px-2.5 py-1 font-label text-[10px] uppercase tracking-wider text-primary">
                          <span className="material-symbols-outlined text-[14px]" data-weight="fill">emoji_events</span>
                          WINNER
                        </div>
                      )
                      : <div className="mb-3 h-6" />}
                    <h3 className={`font-headline text-xl font-bold tracking-tight ${titleClasses}`}>{label}</h3>
                  </div>
                  <span className={`material-symbols-outlined text-3xl ${highlighted ? 'text-primary opacity-50' : 'text-outline-variant'}`}>{icon}</span>
                </div>
                <div className="relative z-10 grid grid-cols-2 gap-3">
                  {METRICS.map(([key, title], index) => (
                    <div
                      key={key}
                      className={`rounded-lg bg-surface-container-highest ${index < 2 ? 'p-3' : 'p-2'} ${highlighted && index < 2 ? 'border-l-2 border-primary' : ''} ${index === 4 ? 'col-span-2' : ''}`}
                    >
                      <p className="mb-1 font-label text-[10px] uppercase tracking-wider text-on-surface-variant">{title}</p>
                      <p className={`font-headline ${index < 2 ? 'text-lg font-bold' : 'text-sm font-semibold'} ${metricTextClasses}`}>
                        {formatMetric(metrics, key)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </section>

        {winningModel.comparable && (
          <p role="status" className="-mt-6 mb-0 font-body text-sm text-on-surface-variant">
            Models are comparable on the scaffold-split test set
          </p>
        )}

        <section className="rounded-xl border-l border-t border-outline-variant/15 bg-surface-container-low/70 p-8 backdrop-blur-xl">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-headline text-2xl font-bold tracking-tight text-on-surface">Performance Curves</h2>
              <p className="mt-1 font-body text-sm text-on-surface-variant">Receiver Operating Characteristic (ROC)</p>
            </div>
            <div className="flex flex-wrap gap-4">
              {MODEL_CARDS.map(({ id, label }) => (
                <div key={id} className="flex items-center gap-2">
                  <div className={`h-0.5 w-3 rounded ${id === 'transformer' ? 'bg-primary' : id === 'xgboost' ? 'bg-outline-variant' : 'bg-outline-variant/50'}`} />
                  <span className="font-label text-xs text-on-surface-variant">{label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="relative h-[400px] w-full border-b border-l border-outline-variant/20 p-4">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
                  <XAxis dataKey="fpr" type="number" domain={[0, 1]} tick={{ fill: '#85948d', fontSize: 10 }} stroke="#3b4a44" tickCount={5} />
                  <YAxis type="number" domain={[0, 1]} tick={{ fill: '#85948d', fontSize: 10 }} stroke="#3b4a44" tickCount={5} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#161b2b', borderColor: '#3b4a44', borderRadius: '8px', color: '#ffffff' }}
                    itemStyle={{ color: '#fff' }}
                    labelStyle={{ color: '#85948d' }}
                  />
                  <Line dataKey="baseline" name="Baseline" type="linear" stroke="#3b4a44" strokeDasharray="5 5" strokeWidth={1} dot={false} isAnimationActive={false} legendType="none" />
                  <Line dataKey="rf" name="Random Forest" type="linear" stroke="#85948d" strokeWidth={2} dot={false} connectNulls={false} isAnimationActive={false} />
                  <Line dataKey="xgboost" name="XGBoost" type="linear" stroke="#3b4a44" strokeWidth={2} dot={false} connectNulls={false} isAnimationActive={false} />
                  <Line dataKey="transformer" name="Transformer" type="linear" stroke="#46f1c5" strokeWidth={3} dot={false} connectNulls={false} isAnimationActive={false} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <p className="flex h-full items-center justify-center font-body text-sm text-on-surface-variant">ROC curve data unavailable for this split.</p>
            )}
            <div className="pointer-events-none absolute -left-12 top-1/2 -translate-y-1/2 -rotate-90 font-label text-xs uppercase tracking-widest text-on-surface-variant">True Positive Rate</div>
            <div className="pointer-events-none absolute -bottom-10 left-1/2 -translate-x-1/2 font-label text-xs uppercase tracking-widest text-on-surface-variant">False Positive Rate</div>
          </div>
          <div className="h-12" />
        </section>

        <section>
          <h2 className="mb-6 font-headline text-2xl font-bold tracking-tight text-on-surface">Confusion Matrices</h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {MODEL_CARDS.map(({ id, label }) => {
              const matrix = visibleMetrics[id]?.confusion_matrix;
              const validMatrix = Array.isArray(matrix)
                && matrix.length === 2
                && matrix.every((row: unknown) => Array.isArray(row) && row.length === 2);
              return (
                <div key={id} className={`rounded-xl border p-5 ${id === 'transformer' ? 'border-primary/20' : 'border-outline-variant/20'} bg-surface-container-highest/50`}>
                  <h4 className={`mb-4 text-center font-label text-sm font-semibold ${id === 'transformer' ? 'text-primary' : 'text-on-surface-variant'}`}>{label}</h4>
                  {validMatrix ? (
                    <div className="mx-auto grid w-full max-w-[200px] grid-cols-3 grid-rows-3 gap-1 text-center font-body text-xs">
                      <div />
                      <div className="mb-1 text-outline">Pred 0</div>
                      <div className="mb-1 text-outline">Pred 1</div>
                      <div className="flex items-center justify-end pr-2 text-outline">Act 0</div>
                      <div className="rounded-sm bg-primary/80 py-3 font-bold text-on-primary-fixed">{Number(matrix[0][0]).toLocaleString()}</div>
                      <div className="rounded-sm border border-primary/20 bg-primary/10 py-3 text-primary">{Number(matrix[0][1]).toLocaleString()}</div>
                      <div className="flex items-center justify-end pr-2 text-outline">Act 1</div>
                      <div className="rounded-sm border border-primary/20 bg-primary/10 py-3 text-primary">{Number(matrix[1][0]).toLocaleString()}</div>
                      <div className="rounded-sm bg-primary/90 py-3 font-bold text-on-primary-fixed">{Number(matrix[1][1]).toLocaleString()}</div>
                    </div>
                  ) : (
                    <p className="py-4 text-center font-body text-sm text-on-surface-variant">{split === 'cv' ? 'N/A' : 'Confusion matrix unavailable'}</p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
