import React, { useCallback, useEffect, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/client';

type BatchResult = {
  drug_name: string;
  smiles: string;
  toxicity_label: 'CARDIOTOXIC' | 'SAFE' | string;
  probability: number;
  herg_risk_level: string;
  ic50_nm: number | null;
};

type BatchError = {
  row: number;
  drug_name: string;
  smiles: string;
  error: string;
};

type BatchJob = {
  status: string;
  progress: number;
  processed: number;
  total: number;
  results: BatchResult[];
  errors: BatchError[];
};

function messageFromError(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

function saveBlob(blob: Blob, filename: string) {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

export default function Batch() {
  const navigate = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [step, setStep] = useState(1);
  const [jobId, setJobId] = useState('');
  const [job, setJob] = useState<BatchJob | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [flagged, setFlagged] = useState(false);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const acceptedFile = acceptedFiles[0];
    if (!acceptedFile) return;

    setFile(acceptedFile);
    setJob(null);
    setJobId('');
    setErrorMsg(null);
    setFlagged(false);
    setStep(2);
    const formData = new FormData();
    formData.append('file', acceptedFile);

    try {
      setStep(3);
      const { data } = await apiClient.post<{ job_id: string; total: number }>('/api/batch', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setJobId(data.job_id);
      setJob({
        status: 'processing',
        progress: 0,
        processed: 0,
        total: data.total,
        results: [],
        errors: [],
      });
    } catch (requestError) {
      setStep(1);
      setErrorMsg(messageFromError(requestError, 'Batch upload failed.'));
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    accept: { 'text/csv': ['.csv'] },
    multiple: false,
    noClick: true,
    onDropRejected: () => setErrorMsg('Choose a CSV file with a .csv extension.'),
  });

  useEffect(() => {
    if (!jobId) return undefined;
    let active = true;
    let timer: number | undefined;

    const pollJob = async () => {
      try {
        const { data } = await apiClient.get<BatchJob>(`/api/batch/${jobId}`);
        if (!active) return;
        setJob(data);
        if (data.status === 'completed') {
          setStep(4);
        } else {
          timer = window.setTimeout(pollJob, 1000);
        }
      } catch (requestError) {
        if (active) setErrorMsg(messageFromError(requestError, 'Batch status check failed.'));
      }
    };

    void pollJob();
    return () => {
      active = false;
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [jobId]);

  const downloadCsv = async () => {
    if (!jobId || job?.status !== 'completed') return;
    try {
      const { data } = await apiClient.get(`/api/batch/${jobId}/csv`, { responseType: 'blob' });
      saveBlob(data, `${jobId}.csv`);
    } catch (requestError) {
      setErrorMsg(messageFromError(requestError, 'CSV export failed.'));
    }
  };

  const downloadPdf = async () => {
    if (!jobId || job?.status !== 'completed') return;
    try {
      const { data } = await apiClient.get(`/api/batch/${jobId}/pdf`, { responseType: 'blob' });
      saveBlob(data, `Batch_Report_${jobId}.pdf`);
    } catch (requestError) {
      setErrorMsg(messageFromError(requestError, 'PDF download failed.'));
    }
  };

  const reset = () => {
    setFile(null);
    setJob(null);
    setJobId('');
    setErrorMsg(null);
    setFlagged(false);
    setStep(1);
  };

  const steps = [
    { label: 'Upload', icon: 'check' },
    { label: 'Parse', icon: 'check' },
    { label: 'Predict', icon: 'memory' },
    { label: 'Report', icon: 'summarize' },
  ];

  return (
    <div className="micro-grid relative z-10 mx-auto w-full max-w-7xl bg-surface px-6 pb-28 pt-8 text-on-surface md:px-8 md:pt-12">
      <header className="mb-10 flex flex-wrap items-end justify-between gap-4 md:mb-12">
        <div>
          <h1 className="mb-2 font-headline text-3xl font-extrabold tracking-tight text-on-surface md:text-5xl">Batch Screening</h1>
          <p className="font-body text-on-surface-variant">Upload and process multiple compounds for hERG toxicity prediction.</p>
        </div>
        {jobId && <p className="font-mono text-xs text-on-surface-variant">Job: {jobId}</p>}
      </header>

      <section aria-label="Upload a batch CSV" className="mb-12 md:mb-16">
        <div
          {...getRootProps()}
          className={`group glass-panel flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
            isDragActive ? 'border-primary bg-primary/5' : 'border-primary/30 hover:border-primary/60'
          }`}
        >
          <input {...getInputProps()} />
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-surface-container-highest shadow-[0px_10px_20px_rgba(40,223,181,0.05)] transition-transform group-hover:scale-110">
            <span className="material-symbols-outlined text-3xl text-primary">upload_file</span>
          </div>
          <h2 className="mb-2 font-headline text-xl font-bold text-on-surface">{isDragActive ? 'Drop your CSV file here' : 'Drag & Drop CSV File'}</h2>
          <p className="mb-4 max-w-md font-body text-sm text-on-surface-variant">Or <button type="button" onClick={open} className="text-primary underline underline-offset-4">click to browse</button> from your device.</p>
          <p className="font-label text-xs uppercase tracking-wider text-primary-fixed-dim">Upload CSV with columns: Drug Name, SMILES. Max 5000 rows.</p>
          {file && <p className="mt-4 font-mono text-xs text-on-surface">{file.name}</p>}
        </div>
      </section>

      {errorMsg && (
        <div role="alert" className="mb-6 rounded-xl border border-error/30 bg-error/10 p-4 text-sm text-error">{errorMsg}</div>
      )}

      <section aria-label="Batch processing progress" className="relative mb-12 md:mb-16">
        <div className="absolute left-0 top-1/2 -z-10 h-0.5 w-full -translate-y-1/2 overflow-hidden rounded-full bg-surface-container-high">
          <div className="h-full bg-primary transition-all duration-500" style={{ width: `${job?.progress ?? (step === 1 ? 0 : step === 2 ? 10 : step === 3 ? 62 : 100)}%` }} />
        </div>
        <div className="mx-auto flex w-full max-w-3xl justify-between">
          {steps.map((item, index) => {
            const stepNumber = index + 1;
            const complete = step > stepNumber;
            const active = step === stepNumber;
            return (
              <div className="flex flex-col items-center bg-surface px-2 sm:px-4" key={item.label}>
                <div className={`mb-2 flex h-8 w-8 items-center justify-center rounded-full ${
                  complete ? 'bg-primary text-on-primary shadow-[0_0_15px_rgba(70,241,197,0.3)]'
                    : active ? 'border-2 border-primary bg-surface-container-highest text-primary shadow-[0_0_20px_rgba(70,241,197,0.2)]'
                      : 'border-2 border-outline-variant/30 bg-surface-container-highest text-outline'
                }`}>
                  <span className={`material-symbols-outlined text-sm ${active && step === 3 ? 'animate-pulse' : ''}`}>{complete ? 'check' : item.icon}</span>
                </div>
                <span className={`font-label text-[10px] uppercase tracking-wider sm:text-xs ${complete || active ? 'font-semibold text-primary' : 'text-outline'}`}>{item.label}</span>
                {active && step === 3 && (
                  <span className="mt-1 font-mono text-[10px] text-primary-fixed-dim">
                    {job ? `${job.progress}%` : 'Starting…'}
                  </span>
                )}
              </div>
            );
          })}
        </div>
        {job && step === 3 && (
          <p className="mt-6 text-center font-mono text-xs text-on-surface-variant" role="status">
            Processing {job.processed} of {job.total} compounds
          </p>
        )}
      </section>

      <section aria-label="Batch prediction results" className="glass-panel mb-8 overflow-hidden rounded-xl">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-outline-variant/20 bg-surface-container-high/50 font-label text-xs uppercase tracking-wider text-on-surface-variant">
                <th scope="col" className="p-4 font-semibold">Drug Name</th>
                <th scope="col" className="w-1/4 p-4 font-semibold">SMILES</th>
                <th scope="col" className="p-4 text-center font-semibold">Verdict</th>
                <th scope="col" className="p-4 text-right font-semibold">Confidence</th>
                <th scope="col" className="p-4 text-right font-semibold">hERG Risk</th>
                <th scope="col" className="p-4 text-center font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/10 font-body text-sm">
              {job?.results.length ? job.results.map((result, index) => {
                const isToxic = result.toxicity_label === 'CARDIOTOXIC';
                const probability = Number(result.probability);
                const confidence = Number.isFinite(probability) ? Math.max(probability, 1 - probability) : null;
                return (
                  <tr className="group transition-colors hover:bg-surface-container-highest/30" key={`${result.drug_name}-${index}`}>
                    <td className="p-4 font-semibold text-on-surface">{result.drug_name}</td>
                    <td className="max-w-[150px] truncate p-4 font-mono text-xs text-on-surface-variant" title={result.smiles}>{result.smiles}</td>
                    <td className="p-4 text-center">
                      <span className={`inline-flex items-center rounded border px-2 py-0.5 text-xs font-medium ${
                        isToxic ? 'border-error/20 bg-error-container/20 text-error' : 'border-primary/20 bg-primary-container/10 text-primary'
                      }`}>
                        <span className={`mr-1.5 h-1.5 w-1.5 rounded-full ${isToxic ? 'bg-error' : 'bg-primary'}`} />
                        {isToxic ? 'Cardiotoxic' : 'Safe'}
                      </span>
                    </td>
                    <td className="p-4 text-right font-mono">{confidence === null ? 'N/A' : `${(confidence * 100).toFixed(1)}%`}</td>
                    <td className={`p-4 text-right font-mono ${result.herg_risk_level === 'HIGH' ? 'text-error' : 'text-primary'}`}>{result.herg_risk_level || 'N/A'}</td>
                    <td className="p-4 text-center">
                      <button type="button" aria-label={`View ${result.drug_name} in 3D`} onClick={() => navigate(`/viewer?smiles=${encodeURIComponent(result.smiles)}`, { state: { smiles: result.smiles } })} className="text-outline transition-colors hover:text-primary">
                        <span className="material-symbols-outlined text-[20px]">visibility</span>
                      </button>
                    </td>
                  </tr>
                );
              }) : (
                <tr>
                  <td className="p-12 text-center text-on-surface-variant" colSpan={6}>
                    {step === 3 ? 'Waiting for batch predictions…' : job?.errors.length ? 'No compounds were successfully predicted.' : 'Upload a CSV file to begin batch screening.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-outline-variant/10 bg-surface-container-low/50 p-4">
          <span className="text-xs text-on-surface-variant">
            {job?.status === 'completed' ? `Showing ${job.results.length} of ${job.total} compounds` : job ? `Processed ${job.processed} of ${job.total}` : 'No batch results yet'}
          </span>
          <span className="text-xs text-on-surface-variant">
            {job?.errors.length ? `${job.errors.length} row${job.errors.length === 1 ? '' : 's'} failed` : job?.status === 'completed' ? 'All rows processed' : ''}
          </span>
        </div>
      </section>

      {!!job?.errors.length && (
        <section aria-label="Rows that could not be processed" className="mb-8 rounded-xl border border-error/25 bg-error/5 p-5">
          <h2 className="font-headline font-bold text-error">Rows needing attention</h2>
          <ul className="mt-3 space-y-2 text-sm text-on-surface-variant">
            {job.errors.map((item) => <li key={`${item.row}-${item.drug_name}`}>Row {item.row} · {item.drug_name}: {item.error}</li>)}
          </ul>
        </section>
      )}

      {flagged && <p role="status" className="mb-4 text-right text-xs text-primary">This batch is flagged for review in this session.</p>}

      <div className="fixed bottom-0 left-0 right-0 z-40 flex h-20 items-center justify-end border-t border-outline-variant/10 bg-surface-container-low/90 px-4 shadow-[0_-10px_30px_rgba(0,0,0,0.5)] backdrop-blur-2xl md:left-64 md:px-8">
        <div className="flex flex-wrap justify-end gap-2 sm:gap-4">
          <button type="button" aria-pressed={flagged} onClick={() => setFlagged((current) => !current)} className="rounded-md px-3 py-2 font-label text-xs text-slate-300 transition-colors hover:text-white sm:px-6 sm:text-sm">
            {flagged ? 'Unflag Batch' : 'Flag for Review'}
          </button>
          {job?.status === 'completed' ? (
            <>
              <button type="button" onClick={downloadCsv} className="flex items-center gap-2 rounded-md border border-primary/50 px-3 py-2 font-label text-xs font-semibold text-primary transition-colors hover:bg-primary/10 sm:px-6 sm:text-sm">
                <span className="material-symbols-outlined text-sm">download</span>
                Export CSV
              </button>
              <button type="button" onClick={downloadPdf} className="flex items-center gap-2 rounded-md bg-gradient-to-br from-primary to-primary-container px-3 py-2 font-label text-xs font-bold text-on-primary transition-all hover:brightness-110 sm:px-6 sm:text-sm">
                <span className="material-symbols-outlined text-sm">picture_as_pdf</span>
                Generate PDF Report
              </button>
            </>
          ) : (
            <button type="button" onClick={reset} disabled={!file && !jobId} className="rounded-md border border-outline-variant/30 px-3 py-2 font-label text-xs text-on-surface-variant transition-colors hover:bg-surface-container-high disabled:cursor-not-allowed disabled:opacity-40 sm:px-6 sm:text-sm">
              Start New Batch
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
