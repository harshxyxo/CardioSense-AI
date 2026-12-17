import React, { useEffect, useState } from 'react';
import apiClient from '../api/client';

type ModelMetrics = {
  status?: string;
  metrics?: Record<string, number | null | undefined>;
};

type PerformanceResponse = {
  models?: Record<string, ModelMetrics>;
};

type DatasetStats = {
  total?: number;
  toxic?: number;
  safe?: number;
  per_source?: Record<string, number>;
};

const modelNames: Record<string, string> = {
  rf: 'Random Forest',
  xgboost: 'XGBoost',
  transformer: 'Transformer',
};

const sections = [
  ['Overview', 'overview'],
  ['Dataset and split', 'dataset'],
  ['Models and metrics', 'models'],
  ['API usage', 'api'],
  ['Limitations', 'limitations'],
  ['Support', 'support'],
] as const;

function formatMetric(value: number | null | undefined) {
  return typeof value === 'number' && Number.isFinite(value) ? value.toFixed(4) : 'N/A';
}

export default function Docs() {
  const [stats, setStats] = useState<DatasetStats | null>(null);
  const [models, setModels] = useState<Record<string, ModelMetrics> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const email = import.meta.env.VITE_SUPPORT_EMAIL as string | undefined;

  useEffect(() => {
    let active = true;
    Promise.all([
      apiClient.get<DatasetStats>('/api/dataset/stats'),
      apiClient.get<PerformanceResponse>('/api/models/performance?split=test'),
    ])
      .then(([statsResponse, performanceResponse]) => {
        if (!active) return;
        setStats(statsResponse.data);
        setModels(performanceResponse.data.models || {});
      })
      .catch((requestError: Error) => {
        if (active) setError(requestError.message || 'Unable to load documentation metrics.');
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <article className="relative z-10 mx-auto w-full max-w-7xl space-y-8 px-6 py-12 text-on-surface-variant md:px-12">
      <header id="overview" className="glass-panel rounded-2xl p-8 md:p-12">
        <p className="mb-3 font-label text-xs font-semibold uppercase tracking-[0.2em] text-primary">CardioSense AI</p>
        <h1 className="font-headline text-4xl font-extrabold tracking-tight text-on-surface md:text-5xl">Documentation</h1>
        <p className="mt-4 max-w-3xl leading-relaxed">
          Reference for the CardioSense AI research application, its molecular data, model evaluation, and API workflow.
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <nav aria-label="Documentation contents" className="h-fit rounded-2xl border border-outline-variant/20 bg-surface-container-low/70 p-6 backdrop-blur-xl lg:sticky lg:top-24">
          <h2 className="mb-4 font-headline text-sm font-bold uppercase tracking-widest text-on-surface">On this page</h2>
          <ul className="space-y-3">
            {sections.map(([label, id]) => (
              <li key={id}>
                <a className="text-sm text-on-surface-variant transition-colors hover:text-primary" href={`#${id}`}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="space-y-6">
          <section className="glass-panel scroll-mt-24 rounded-2xl p-6 md:p-8" aria-labelledby="dataset-title" id="dataset">
            <h2 className="font-headline text-2xl font-bold text-on-surface" id="dataset-title">Dataset and evaluation split</h2>
            <p className="mt-3 leading-relaxed">
              {stats
                ? `${stats.total?.toLocaleString() ?? 'N/A'} compounds are available (${stats.toxic?.toLocaleString() ?? 'N/A'} cardiotoxic and ${stats.safe?.toLocaleString() ?? 'N/A'} safe).`
                : 'Loading dataset statistics…'}
            </p>
            {stats?.per_source && (
              <p className="mt-2 text-sm">
                Sources: hERG Central ({stats.per_source.hERG_central?.toLocaleString() ?? 'N/A'}) and hERG Karim ({stats.per_source.hERG_Karim?.toLocaleString() ?? 'N/A'}). ChEMBL is used for curated IC50 data.
              </p>
            )}
            <p className="mt-4 leading-relaxed">
              Model metrics below use a scaffold-split test set. Molecular scaffolds are separated between training, validation, and test partitions to reduce structural leakage.
            </p>
          </section>

          <section className="glass-panel scroll-mt-24 rounded-2xl p-6 md:p-8" aria-labelledby="models-title" id="models">
            <div className="mb-5">
              <h2 className="font-headline text-2xl font-bold text-on-surface" id="models-title">Models and test metrics</h2>
              <p className="mt-2 text-sm">Live values from the backend’s test-split performance endpoint.</p>
            </div>
            {error && (
              <p role="alert" className="mb-4 rounded-lg border border-error/30 bg-error/10 p-3 text-sm text-error">{error}</p>
            )}
            {!models && !error ? (
              <p role="status">Loading model metrics…</p>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-outline-variant/20">
                <table className="w-full min-w-[42rem] border-collapse text-left text-sm">
                  <thead className="bg-surface-container-high/80 text-xs uppercase tracking-wider text-on-surface-variant">
                    <tr>
                      <th scope="col" className="p-4 font-semibold">Model</th>
                      <th scope="col" className="p-4 text-right font-semibold">ROC-AUC</th>
                      <th scope="col" className="p-4 text-right font-semibold">Accuracy</th>
                      <th scope="col" className="p-4 text-right font-semibold">F1</th>
                      <th scope="col" className="p-4 text-right font-semibold">Precision</th>
                      <th scope="col" className="p-4 text-right font-semibold">Recall</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/15">
                    {Object.entries(modelNames).map(([key, name]) => {
                      const model = models?.[key];
                      const metrics = model?.metrics;
                      return (
                        <tr key={key} className="bg-surface-container-low/40">
                          <th scope="row" className="p-4 font-semibold text-on-surface">{name}</th>
                          {model?.status === 'trained' ? (
                            <>
                              <td className="p-4 text-right font-mono">{formatMetric(metrics?.roc_auc)}</td>
                              <td className="p-4 text-right font-mono">{formatMetric(metrics?.accuracy)}</td>
                              <td className="p-4 text-right font-mono">{formatMetric(metrics?.f1)}</td>
                              <td className="p-4 text-right font-mono">{formatMetric(metrics?.precision)}</td>
                              <td className="p-4 text-right font-mono">{formatMetric(metrics?.recall)}</td>
                            </>
                          ) : (
                            <td colSpan={5} className="p-4 text-right text-on-surface-variant">Not trained</td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
            <p className="mt-4 rounded-lg border border-primary/20 bg-primary/5 p-4 text-sm leading-relaxed text-on-surface-variant">
              Models are comparable on the scaffold-split test set (approximately 0.82 ROC-AUC); small differences should not be interpreted as evidence that one model is strictly best.
            </p>
          </section>

          <section className="glass-panel scroll-mt-24 rounded-2xl p-6 md:p-8" aria-labelledby="api-title" id="api">
            <h2 className="font-headline text-2xl font-bold text-on-surface" id="api-title">Run locally</h2>
            <p className="mt-3 leading-relaxed">Start the backend and frontend development servers from the repository root:</p>
            <pre className="mt-5 overflow-x-auto rounded-xl border border-outline-variant/20 bg-surface-container-lowest p-5 font-mono text-sm leading-7 text-primary"><code>{`cd backend
python -m uvicorn main:app --reload

cd frontend
npm install
npm run dev`}</code></pre>
            <p className="mt-4 text-sm">
              Interactive API documentation is available at <code className="rounded bg-surface-container-high px-2 py-1 font-mono text-primary">/docs</code> on the backend host.
            </p>
          </section>

          <section className="glass-panel scroll-mt-24 rounded-2xl p-6 md:p-8" aria-labelledby="limitations-title" id="limitations">
            <h2 className="font-headline text-2xl font-bold text-on-surface" id="limitations-title">Limitations and intended use</h2>
            <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed">
              <li>Predictions are computational estimates for research and education, not diagnoses or clinical advice.</li>
              <li>QT output is categorical and is not an estimate of milliseconds.</li>
              <li>Safety margin is available only for compounds with curated free Cmax data.</li>
              <li>Interaction estimates combine individual model predictions with available rules; they are not a clinical interaction assessment.</li>
              <li>SMOTE is applied only to the training split; the reported training distribution has safe compounds as the minority class.</li>
            </ul>
          </section>

          <section className="glass-panel scroll-mt-24 rounded-2xl p-6 md:p-8" aria-labelledby="support-title" id="support">
            <h2 className="font-headline text-2xl font-bold text-on-surface" id="support-title">Support</h2>
            {email
              ? <p className="mt-3">Contact <a className="text-primary underline decoration-primary/40 underline-offset-4 hover:text-primary-fixed" href={`mailto:${email}`}>{email}</a>.</p>
              : <p className="mt-3">No support email is configured.</p>}
          </section>
        </div>
      </div>
    </article>
  );
}
