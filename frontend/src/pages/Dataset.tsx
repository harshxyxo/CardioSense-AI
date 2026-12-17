import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import apiClient from '../api/client';

type Filters = {
  tox_class: string;
  source: string[];
  mw_min: number;
  mw_max: number;
  logp_min: number;
  logp_max: number;
  q: string;
};

const DEFAULT_SOURCES = ['hERG_central', 'hERG_Karim'];
const DEFAULT_FILTERS: Filters = {
  tox_class: 'All',
  source: DEFAULT_SOURCES,
  mw_min: 100,
  mw_max: 1000,
  logp_min: -2,
  logp_max: 8,
  q: '',
};
const SECTION_ITEMS = [
  { icon: 'database', label: 'All Datasets' },
  { icon: 'biotech', label: 'Toxicity Indices' },
  { icon: 'science', label: 'Chemical Library' },
  { icon: 'save', label: 'Saved Queries' },
  { icon: 'edit_note', label: 'Lab Notes' },
] as const;
type Section = typeof SECTION_ITEMS[number]['label'];

function toQueryParams(filters: Filters, limit = 15) {
  const params = new URLSearchParams();
  params.set('page', '1');
  params.set('limit', String(limit));
  if (filters.tox_class !== 'All') params.set('tox_class', filters.tox_class);
  const sources = filters.source.length ? filters.source : ['__none__'];
  sources.forEach((source) => params.append('source', source));
  params.set('mw_min', String(filters.mw_min));
  params.set('mw_max', String(filters.mw_max));
  params.set('logp_min', String(filters.logp_min));
  params.set('logp_max', String(filters.logp_max));
  if (filters.q.trim()) params.set('q', filters.q.trim());
  return params;
}

function compact(value: unknown, digits = 2) {
  return typeof value === 'number' && Number.isFinite(value) ? value.toFixed(digits) : '—';
}

export default function Dataset() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const routeQuery = searchParams.get('q') || '';
  const [data, setData] = useState<{ total: number; compounds: any[] }>({ total: 0, compounds: [] });
  const [stats, setStats] = useState<any>({ total: 0, toxic: 0, safe: 0, per_source: {} });
  const [sourceOptions, setSourceOptions] = useState<string[]>(DEFAULT_SOURCES);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [expandedSvg, setExpandedSvg] = useState('');
  const [svgError, setSvgError] = useState<string | null>(null);
  const [svgLoading, setSvgLoading] = useState(false);
  const [toxicityClass, setToxicityClass] = useState('All');
  const [sources, setSources] = useState<Record<string, boolean>>(
    Object.fromEntries(DEFAULT_SOURCES.map((source) => [source, true])),
  );
  const [mw, setMw] = useState<[number, number]>([100, 1000]);
  const [logp, setLogp] = useState<[number, number]>([-2, 8]);
  const [searchTerm, setSearchTerm] = useState(routeQuery);
  const [appliedFilters, setAppliedFilters] = useState<Filters>({ ...DEFAULT_FILTERS, q: routeQuery });
  const [histogram, setHistogram] = useState<any[]>([]);
  const [scaffolds, setScaffolds] = useState<any[]>([]);
  const [section, setSection] = useState<Section>('All Datasets');
  const [sectionLoading, setSectionLoading] = useState(false);
  const [sectionError, setSectionError] = useState<string | null>(null);
  const [toxicityIndices, setToxicityIndices] = useState<any>(null);
  const [chemicalLibrary, setChemicalLibrary] = useState<any[]>([]);
  const [savedQueries, setSavedQueries] = useState<any[]>([]);
  const [notes, setNotes] = useState<any[]>([]);
  const [queryName, setQueryName] = useState('');
  const [noteTitle, setNoteTitle] = useState('');
  const [noteText, setNoteText] = useState('');
  const [editingNoteTitle, setEditingNoteTitle] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const selectedSources = useMemo(
    () => sourceOptions.filter((source) => sources[source] !== false),
    [sourceOptions, sources],
  );

  useEffect(() => {
    let active = true;
    apiClient.get('/api/dataset/stats')
      .then((response) => {
        if (!active) return;
        const nextStats = response.data || {};
        setStats(nextStats);
        const options = Object.keys(nextStats.per_source || {});
        if (options.length) {
          setSourceOptions(options);
          setSources((current) => Object.fromEntries(options.map((source) => [source, current[source] !== false])));
          setAppliedFilters((current) => ({
            ...current,
            source: current.source.length ? options.filter((source) => current.source.includes(source) || !DEFAULT_SOURCES.includes(source)) : options,
          }));
        }
      })
      .catch((error) => {
        if (active) setErrorMsg(error.message || 'Failed to load dataset statistics');
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setErrorMsg(null);
    setExpandedRow(null);
    const params = toQueryParams(appliedFilters, 25);
    Promise.all([
      apiClient.get('/api/dataset', { params }),
      apiClient.get('/api/dataset/mw-histogram', { params }),
      apiClient.get('/api/dataset/scaffolds'),
    ])
      .then(([datasetResponse, histogramResponse, scaffoldResponse]) => {
        if (!active) return;
        setData({
          total: Number(datasetResponse.data.total || 0),
          compounds: (datasetResponse.data.items || []).map((item: any) => ({
            ...item,
            toxicity_label: item.label ?? item.toxicity_label,
          })),
        });
        setHistogram(histogramResponse.data.bins || []);
        setScaffolds(scaffoldResponse.data.alerts || []);
      })
      .catch((error) => {
        if (active) setErrorMsg(error.message || 'Failed to load dataset');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [appliedFilters]);

  useEffect(() => {
    if (routeQuery === searchTerm) return;
    setSearchTerm(routeQuery);
    setAppliedFilters((current) => ({ ...current, q: routeQuery }));
  }, [routeQuery]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setAppliedFilters((current) => current.q === searchTerm ? current : { ...current, q: searchTerm });
    }, 350);
    return () => window.clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    let active = true;
    setSectionError(null);
    if (section === 'All Datasets') return () => { active = false; };

    setSectionLoading(true);
    const requests: Record<Exclude<Section, 'All Datasets'>, () => Promise<any>> = {
      'Toxicity Indices': () => apiClient.get('/api/dataset/toxicity-indices'),
      'Chemical Library': () => apiClient.get('/api/dataset/scaffold-library'),
      'Saved Queries': () => apiClient.get('/api/saved-queries'),
      'Lab Notes': () => apiClient.get('/api/notes'),
    };
    requests[section]().then((response) => {
      if (!active) return;
      if (section === 'Toxicity Indices') setToxicityIndices(response.data);
      if (section === 'Chemical Library') setChemicalLibrary(response.data.items || []);
      if (section === 'Saved Queries') setSavedQueries(response.data.items || response.data || []);
      if (section === 'Lab Notes') setNotes(response.data.items || response.data || []);
    }).catch((error) => {
      if (active) setSectionError(error.message || `Could not load ${section.toLowerCase()}`);
    }).finally(() => {
      if (active) setSectionLoading(false);
    });
    return () => {
      active = false;
    };
  }, [section]);

  const applyFilters = () => {
    setActionError(null);
    setAppliedFilters({
      tox_class: toxicityClass,
      source: selectedSources,
      mw_min: mw[0],
      mw_max: mw[1],
      logp_min: logp[0],
      logp_max: logp[1],
      q: searchTerm,
    });
  };

  const resetFilters = () => {
    setToxicityClass('All');
    setSources(Object.fromEntries(sourceOptions.map((source) => [source, true])));
    setMw([100, 1000]);
    setLogp([-2, 8]);
    setSearchTerm('');
    setAppliedFilters({ ...DEFAULT_FILTERS, source: sourceOptions, q: '' });
    setActionError(null);
  };

  const exportCsv = async () => {
    setActionError(null);
    try {
      const response = await apiClient.get('/api/dataset/export', {
        params: toQueryParams(appliedFilters, 5000),
        responseType: 'blob',
      });
      const url = URL.createObjectURL(new Blob([response.data], { type: 'text/csv;charset=utf-8' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'cardiosense_dataset.csv';
      link.style.display = 'none';
      document.body.appendChild(link);
      try {
        link.click();
      } finally {
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    } catch (error: any) {
      setActionError(error.message || 'Could not export the filtered dataset');
    }
  };

  const toggleRow = async (compound: any) => {
    const id = String(compound.compound_id);
    if (expandedRow === id) {
      setExpandedRow(null);
      return;
    }
    setExpandedRow(id);
    setExpandedSvg('');
    setSvgError(null);
    setSvgLoading(true);
    try {
      const response = await apiClient.post('/api/structure/image', { smiles: compound.smiles });
      setExpandedSvg(response.data.svg);
    } catch (error: any) {
      setSvgError(error.message || 'Could not render the molecular structure');
    } finally {
      setSvgLoading(false);
    }
  };

  const saveQuery = async () => {
    const name = queryName.trim();
    if (!name) {
      setActionError('Enter a name for this saved query.');
      return;
    }
    try {
      const response = await apiClient.post('/api/saved-queries', {
        name,
        filters: {
          tox_class: toxicityClass,
          source: selectedSources,
          mw_min: mw[0],
          mw_max: mw[1],
          logp_min: logp[0],
          logp_max: logp[1],
          q: searchTerm,
        },
      });
      setSavedQueries((current) => [response.data, ...current.filter((query) => query.name !== name)]);
      setQueryName('');
      setActionError(null);
    } catch (error: any) {
      setActionError(error.message || 'Could not save this query');
    }
  };

  const applySavedQuery = (saved: any) => {
    const filters = saved.filters || {};
    const selected = Array.isArray(filters.source) ? filters.source : [];
    setToxicityClass(filters.tox_class || 'All');
    setSources(Object.fromEntries(sourceOptions.map((source) => [source, selected.includes(source)])));
    setMw([Number(filters.mw_min ?? 100), Number(filters.mw_max ?? 1000)]);
    setLogp([Number(filters.logp_min ?? -2), Number(filters.logp_max ?? 8)]);
    setSearchTerm(filters.q || '');
    setAppliedFilters({
      tox_class: filters.tox_class || 'All',
      source: selected,
      mw_min: Number(filters.mw_min ?? 100),
      mw_max: Number(filters.mw_max ?? 1000),
      logp_min: Number(filters.logp_min ?? -2),
      logp_max: Number(filters.logp_max ?? 8),
      q: filters.q || '',
    });
    setSection('All Datasets');
  };

  const deleteSavedQuery = async (name: string) => {
    try {
      await apiClient.delete(`/api/saved-queries/${encodeURIComponent(name)}`);
      setSavedQueries((current) => current.filter((query) => query.name !== name));
    } catch (error: any) {
      setSectionError(error.message || 'Could not delete the saved query');
    }
  };

  const saveNote = async () => {
    const title = noteTitle.trim();
    const text = noteText.trim();
    if (!title || !text) {
      setActionError('Enter both a title and note text.');
      return;
    }
    try {
      if (editingNoteTitle) {
        await apiClient.put(`/api/notes/${encodeURIComponent(editingNoteTitle)}`, { title, text });
        setNotes((current) => current.map((note) => note.title === editingNoteTitle ? { ...note, title, text } : note));
      } else {
        const response = await apiClient.post('/api/notes', { title, text });
        setNotes((current) => [response.data, ...current]);
      }
      setNoteTitle('');
      setNoteText('');
      setEditingNoteTitle(null);
      setActionError(null);
    } catch (error: any) {
      setActionError(error.message || 'Could not save the lab note');
    }
  };

  const deleteNote = async (title: string) => {
    try {
      await apiClient.delete(`/api/notes/${encodeURIComponent(title)}`);
      setNotes((current) => current.filter((note) => note.title !== title));
    } catch (error: any) {
      setSectionError(error.message || 'Could not delete the lab note');
    }
  };

  const chartMax = Math.max(1, ...histogram.map((bin) => Number(bin.count || 0)));
  const scaffoldMax = Math.max(1, ...scaffolds.map((item) => Number(item.percentage || 0)));

  return (
    <div className="flex min-h-full w-full">
      <aside className="sticky top-0 hidden h-[calc(100vh-4rem)] w-64 shrink-0 flex-col border-r ghost-border bg-gradient-to-r from-[#161b2b] to-[#0e1322] pt-6 md:flex">
        <div className="mb-8 px-6">
          <h2 className="font-headline text-xl font-bold tracking-tighter text-slate-100">Data Explorer</h2>
          <p className="mt-1 font-label text-xs uppercase tracking-widest text-on-surface-variant">Chemical Library</p>
        </div>
        <div className="mb-6 px-4">
          <button type="button" onClick={() => navigate('/predict')} className="bio-glow flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-br from-primary to-primary-container px-4 py-3 font-headline font-semibold text-on-primary transition-opacity hover:opacity-90">
            <span className="material-symbols-outlined">add</span>
            New Analysis
          </button>
        </div>
        <ul className="flex flex-1 flex-col gap-2 overflow-y-auto px-4">
          {SECTION_ITEMS.map(({ icon, label }) => (
            <li key={label}>
              <button
                type="button"
                onClick={() => { setSection(label); setActionError(null); }}
                aria-current={section === label ? 'page' : undefined}
                className={`flex w-full items-center gap-3 rounded-r-lg border-l-4 px-4 py-3 text-left font-label text-sm font-medium transition-all duration-200 ${
                  section === label
                    ? 'border-[#00d4aa] bg-gradient-to-r from-[#46f1c5]/10 to-transparent text-[#46f1c5]'
                    : 'border-transparent text-slate-500 hover:translate-x-1 hover:bg-[#25293a] hover:text-slate-300'
                }`}
              >
                <span className="material-symbols-outlined">{icon}</span>
                {label}
              </button>
            </li>
          ))}
        </ul>
        <ul className="mt-auto flex flex-col gap-2 border-t ghost-border px-4 py-6">
          <li><a href="/docs#support" className="flex items-center gap-3 px-4 py-2 font-label text-xs uppercase tracking-widest text-slate-500 transition-colors hover:text-slate-300"><span className="material-symbols-outlined text-sm">sensors</span>System Status</a></li>
          <li><a href="/docs" className="flex items-center gap-3 px-4 py-2 font-label text-xs uppercase tracking-widest text-slate-500 transition-colors hover:text-slate-300"><span className="material-symbols-outlined text-sm">help_center</span>Support</a></li>
        </ul>
      </aside>

      <div className="min-w-0 flex-1">
        <main className="mx-auto flex w-full max-w-[1600px] flex-col gap-8 p-6 lg:p-10">
          <section className="grid w-full grid-cols-1 gap-4 md:grid-cols-4">
            <div className="glass-panel group relative flex flex-col justify-between overflow-hidden rounded-xl p-6">
              <div className="absolute -right-4 -top-4 text-8xl text-surface-container-highest opacity-50 transition-colors duration-500 group-hover:text-primary/10"><span className="material-symbols-outlined" data-weight="fill">hub</span></div>
              <span className="z-10 mb-4 font-label text-xs uppercase tracking-widest text-on-surface-variant">Total Compounds</span>
              <span className="z-10 font-headline text-4xl font-extrabold text-on-surface">{Number(stats.total || 0).toLocaleString()}</span>
            </div>
            <div className="glass-panel group relative flex flex-col justify-between overflow-hidden rounded-xl p-6">
              <div className="absolute left-0 top-0 h-full w-1 bg-error" />
              <span className="mb-4 pl-2 font-label text-xs uppercase tracking-widest text-on-surface-variant">Cardiotoxic Count</span>
              <span className="pl-2 font-headline text-4xl font-extrabold text-error">{Number(stats.toxic || 0).toLocaleString()}</span>
            </div>
            <div className="glass-panel group relative flex flex-col justify-between overflow-hidden rounded-xl p-6">
              <div className="absolute left-0 top-0 h-full w-1 bg-primary" />
              <span className="mb-4 pl-2 font-label text-xs uppercase tracking-widest text-on-surface-variant">Safe Count</span>
              <span className="pl-2 font-headline text-4xl font-extrabold text-primary">{Number(stats.safe || 0).toLocaleString()}</span>
            </div>
            <div className="glass-panel flex flex-col justify-between rounded-xl p-6">
              <span className="mb-4 font-label text-xs uppercase tracking-widest text-on-surface-variant">Data Sources</span>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(stats.per_source || {}).length ? Object.keys(stats.per_source) : sourceOptions).map((source) => (
                  <span key={source} className="rounded bg-surface-container-highest px-2 py-1 text-xs font-medium text-on-surface">{source}</span>
                ))}
              </div>
            </div>
          </section>

          {section === 'All Datasets' ? (
            <>
              <div className="grid flex-1 grid-cols-1 gap-8 xl:grid-cols-4">
                <aside className="flex flex-col gap-6 xl:col-span-1">
                  <div className="glass-panel flex h-full flex-col rounded-xl border-t-[3px] border-t-primary/50 p-6">
                    <h3 className="mb-6 flex items-center gap-2 font-headline text-lg font-bold text-on-surface">
                      <span className="material-symbols-outlined text-xl text-primary">tune</span>
                      Analysis Parameters
                    </h3>
                    <div className="mb-8">
                      <h4 className="mb-3 font-label text-xs uppercase tracking-widest text-on-surface-variant">Toxicity Class</h4>
                      <div className="flex gap-2 rounded-lg border ghost-border bg-surface-container-lowest p-1">
                        {['All', 'Safe', 'Toxic'].map((value) => (
                          <button key={value} type="button" onClick={() => setToxicityClass(value)} aria-pressed={toxicityClass === value} className={`flex-1 rounded px-3 py-1.5 text-sm font-medium ${toxicityClass === value ? 'bg-surface-container-high text-on-surface shadow-sm' : 'text-on-surface-variant transition-colors hover:bg-surface-container-high/50 hover:text-on-surface'}`}>
                            {value}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="mb-8">
                      <h4 className="mb-3 font-label text-xs uppercase tracking-widest text-on-surface-variant">Data Sources</h4>
                      <div className="flex flex-col gap-3">
                        {sourceOptions.map((source) => (
                          <label key={source} className="group flex cursor-pointer items-center gap-3">
                            <span className={`relative flex h-5 w-5 items-center justify-center rounded border transition-colors ${sources[source] !== false ? 'border-primary bg-surface-container-highest' : 'border-outline-variant bg-surface-container-highest group-hover:border-primary'}`}>
                              <input className="absolute inset-0 cursor-pointer opacity-0" type="checkbox" checked={sources[source] !== false} onChange={(event) => setSources((current) => ({ ...current, [source]: event.target.checked }))} />
                              {sources[source] !== false && <span className="material-symbols-outlined pointer-events-none absolute text-sm text-primary" data-weight="fill">check</span>}
                            </span>
                            <span className="text-sm text-on-surface">{source}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                    <div className="mb-8">
                      <div className="mb-3 flex items-center justify-between">
                        <h4 className="font-label text-xs uppercase tracking-widest text-on-surface-variant">Molecular Wt.</h4>
                        <span className="font-mono text-xs text-primary">{mw[0]} - {mw[1]} Da</span>
                      </div>
                      <div className="space-y-2">
                        <label className="block text-xs text-on-surface-variant" htmlFor="mw-min">Minimum: {mw[0]} Da</label>
                        <input id="mw-min" className="w-full" type="range" min="0" max={mw[1]} value={mw[0]} onChange={(event) => setMw(([minimum, maximum]) => [Math.min(Number(event.target.value), maximum), maximum])} />
                        <label className="block text-xs text-on-surface-variant" htmlFor="mw-max">Maximum: {mw[1]} Da</label>
                        <input id="mw-max" className="w-full" type="range" min={mw[0]} max="1500" value={mw[1]} onChange={(event) => setMw(([minimum]) => [minimum, Math.max(Number(event.target.value), minimum)])} />
                      </div>
                    </div>
                    <div className="mb-8">
                      <div className="mb-3 flex items-center justify-between">
                        <h4 className="font-label text-xs uppercase tracking-widest text-on-surface-variant">LogP</h4>
                        <span className="font-mono text-xs text-primary">{logp[0]} to {logp[1]}</span>
                      </div>
                      <div className="space-y-2">
                        <label className="block text-xs text-on-surface-variant" htmlFor="logp-min">Minimum: {logp[0]}</label>
                        <input id="logp-min" className="w-full" type="range" min="-5" max={logp[1]} step="0.1" value={logp[0]} onChange={(event) => setLogp(([minimum, maximum]) => [Math.min(Number(event.target.value), maximum), maximum])} />
                        <label className="block text-xs text-on-surface-variant" htmlFor="logp-max">Maximum: {logp[1]}</label>
                        <input id="logp-max" className="w-full" type="range" min={logp[0]} max="10" step="0.1" value={logp[1]} onChange={(event) => setLogp(([minimum]) => [minimum, Math.max(Number(event.target.value), minimum)])} />
                      </div>
                    </div>
                    <div className="mt-auto flex gap-2">
                      <button type="button" onClick={applyFilters} className="w-full rounded-lg border border-outline-variant bg-surface-container-highest py-2 font-label text-sm font-medium text-primary transition-all hover:border-primary/50 hover:bg-surface-bright">Apply Filters</button>
                      <button type="button" onClick={resetFilters} className="rounded-lg border border-outline-variant/50 px-3 py-2 font-label text-sm text-on-surface-variant transition-colors hover:text-on-surface">Reset</button>
                    </div>
                  </div>
                </aside>

                <div className="flex min-w-0 flex-col gap-6 xl:col-span-3">
                  <div className="glass-panel flex h-[600px] min-w-0 flex-col overflow-hidden rounded-xl">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b ghost-border bg-surface-container-low/50 px-6 py-4">
                      <h3 className="font-headline text-lg font-bold text-on-surface">Drug Compound Databank <span className="ml-2 text-sm font-normal text-on-surface-variant">({data.total.toLocaleString()} matches)</span></h3>
                      <div className="flex min-w-0 items-center gap-2">
                        <button type="button" onClick={exportCsv} aria-label="Export filtered dataset as CSV" className="rounded-md bg-surface-container-highest p-2 text-on-surface-variant transition-colors hover:text-primary">
                          <span className="material-symbols-outlined text-sm">download</span>
                        </button>
                        <div className="relative min-w-0">
                          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-sm text-on-surface-variant">search</span>
                          <input type="search" value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') applyFilters(); }} placeholder="Search SMILES or ID..." aria-label="Search compounds by SMILES or ID" className="w-48 rounded-md border-none bg-surface-container-lowest py-1.5 pl-9 pr-4 text-sm text-on-surface placeholder:text-on-surface-variant/50 focus:ring-1 focus:ring-primary sm:w-64" />
                        </div>
                      </div>
                    </div>
                    {actionError && <p role="alert" className="border-b border-error/30 px-6 py-2 text-sm text-error">{actionError}</p>}
                    {errorMsg && <p role="alert" className="border-b border-error/30 px-6 py-2 text-sm text-error">{errorMsg}</p>}
                    <div className="min-w-0 flex-1 overflow-auto">
                      <table className="w-full table-fixed whitespace-nowrap text-left text-sm">
                        <thead className="sticky top-0 z-10 bg-surface-container-highest/90 backdrop-blur-md">
                          <tr>
                            <th className="w-[13%] px-3 py-3 font-label text-xs font-medium uppercase tracking-widest text-on-surface-variant sm:px-6">Compound ID</th>
                            <th className="w-[38%] px-3 py-3 font-label text-xs font-medium uppercase tracking-widest text-on-surface-variant sm:px-6">SMILES</th>
                            <th className="w-[12%] px-2 py-3 text-right font-label text-xs font-medium uppercase tracking-widest text-on-surface-variant">Mol Wt</th>
                            <th className="w-[10%] px-2 py-3 text-right font-label text-xs font-medium uppercase tracking-widest text-on-surface-variant">LogP</th>
                            <th className="w-[13%] px-2 py-3 text-right font-label text-xs font-medium uppercase tracking-widest text-on-surface-variant">hERG IC50</th>
                            <th className="w-[14%] px-2 py-3 text-center font-label text-xs font-medium uppercase tracking-widest text-on-surface-variant">Toxicity</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-outline-variant/20">
                          {loading ? (
                            <tr><td colSpan={6} className="p-8 text-center text-on-surface-variant"><span className="material-symbols-outlined mr-2 animate-spin align-middle">sync</span>Loading data...</td></tr>
                          ) : data.compounds.length ? data.compounds.map((compound: any, index: number) => {
                            const id = String(compound.compound_id || index);
                            const expanded = expandedRow === id;
                            const toxic = Number(compound.toxicity_label) === 1;
                            const alerts = Array.isArray(compound.alerts) ? compound.alerts : [];
                            const ic50 = compound.hERG_ic50_um ?? compound.herg_ic50_um;
                            return (
                              <React.Fragment key={id}>
                                <tr
                                  onClick={() => toggleRow(compound)}
                                  onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); toggleRow(compound); } }}
                                  tabIndex={0}
                                  aria-expanded={expanded}
                                  className={`cursor-pointer transition-colors hover:bg-surface-container-highest/30 ${expanded ? toxic ? 'border-l-2 border-l-error bg-error/5' : 'border-l-2 border-l-primary bg-primary/5' : ''}`}
                                >
                                  <td className={`overflow-hidden text-ellipsis px-3 py-4 font-mono text-xs sm:px-6 ${expanded ? 'font-bold text-primary' : 'text-secondary'}`}>{compound.compound_id}</td>
                                  <td className="overflow-hidden text-ellipsis px-3 py-4 font-mono text-xs text-on-surface sm:px-6" title={compound.smiles}>{compound.smiles}</td>
                                  <td className={`px-2 py-4 text-right font-mono text-xs ${expanded ? 'font-bold text-on-surface' : 'text-on-surface-variant'}`}>{compact(compound.mw ?? compound.molecular_weight, 1)}</td>
                                  <td className={`px-2 py-4 text-right font-mono text-xs ${expanded ? 'font-bold text-on-surface' : 'text-on-surface-variant'}`}>{compact(compound.logp, 2)}</td>
                                  <td className={`px-2 py-4 text-right font-mono text-xs ${expanded ? toxic ? 'font-bold text-error' : 'font-bold text-primary' : 'text-on-surface-variant'}`}>{ic50 == null ? '-' : `${compact(Number(ic50), 4)} µM`}</td>
                                  <td className="px-2 py-4 text-center">
                                    <span className={`inline-flex items-center rounded border px-2 py-0.5 text-xs font-medium ${toxic ? 'border-error/20 bg-error/10 text-error' : 'border-primary/20 bg-primary/10 text-primary'}`}>{toxic ? 'Toxic' : 'Safe'}</span>
                                  </td>
                                </tr>
                                {expanded && (
                                  <tr className="bg-surface-container-lowest/50">
                                    <td className="p-0" colSpan={6}>
                                      <div className="grid grid-cols-1 gap-8 px-8 py-6 lg:grid-cols-3">
                                        <div className="relative flex flex-col items-center justify-center rounded-lg border ghost-border bg-surface-container-lowest p-4 lg:col-span-1">
                                          <div className="absolute left-2 top-2 font-label text-xs uppercase tracking-wider text-on-surface-variant">2D Structure</div>
                                          <div className="mt-4 flex h-40 w-full items-center justify-center overflow-hidden [&>svg]:h-full [&>svg]:max-w-full">
                                            {svgLoading ? <span className="text-xs text-on-surface-variant">Rendering structure...</span> : svgError ? <span role="alert" className="text-center text-xs text-error">{svgError}</span> : expandedSvg ? <div className="h-full w-full [&>svg]:h-full [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: expandedSvg }} /> : <span className="text-xs text-on-surface-variant">Structure unavailable</span>}
                                          </div>
                                        </div>
                                        <div className="lg:col-span-2">
                                          <h5 className="mb-4 border-b pb-2 font-headline text-sm font-semibold text-on-surface ghost-border">Full Descriptors</h5>
                                          <div className="grid grid-cols-2 gap-x-6 gap-y-4 md:grid-cols-3">
                                            {[
                                              { label: 'Polar Surface Area', value: compound.tpsa ?? compound.psa, suffix: ' Å²' },
                                              { label: 'H-Bond Donors', value: compound.hbd },
                                              { label: 'H-Bond Acceptors', value: compound.hba },
                                              { label: 'Rotatable Bonds', value: compound.rot_bonds },
                                              { label: 'Aromatic Rings', value: compound.arom_rings },
                                              { label: 'Alerts', value: alerts.length ? alerts.join(', ') : 'None', warning: alerts.length > 0 },
                                            ].map((descriptor) => (
                                              <div key={descriptor.label}>
                                                <div className="mb-1 font-label text-[10px] uppercase tracking-widest text-on-surface-variant">{descriptor.label}</div>
                                                <div className={`font-mono text-sm ${descriptor.warning ? 'text-error' : 'text-on-surface'}`}>
                                                  {descriptor.warning && <span className="material-symbols-outlined mr-1 align-middle text-[14px]">warning</span>}
                                                  {descriptor.value == null ? '—' : `${descriptor.value}${descriptor.suffix || ''}`}
                                                </div>
                                              </div>
                                            ))}
                                          </div>
                                          <div className="mt-6 flex gap-3">
                                            <button type="button" onClick={(event) => { event.stopPropagation(); navigate(`/predict?smiles=${encodeURIComponent(compound.smiles)}`); }} className="rounded border border-primary/30 bg-surface-container-highest px-4 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-surface-bright">Run Deep Analysis</button>
                                            <button type="button" disabled={!String(compound.compound_id || '').startsWith('CHEMBL')} onClick={(event) => { event.stopPropagation(); window.open(`https://www.ebi.ac.uk/chembl/explore/compound/${encodeURIComponent(compound.compound_id)}`, '_blank', 'noopener,noreferrer'); }} className="rounded px-4 py-1.5 text-xs font-medium text-on-surface-variant underline transition-colors hover:text-on-surface disabled:cursor-not-allowed disabled:opacity-40">View External DB</button>
                                          </div>
                                        </div>
                                      </div>
                                    </td>
                                  </tr>
                                )}
                              </React.Fragment>
                            );
                          }) : !loading && (
                            <tr><td colSpan={6} className="p-8 text-center text-on-surface-variant">No compounds match the selected filters.</td></tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-8 lg:grid-cols-2">
                    <div className="glass-panel relative overflow-hidden rounded-xl p-6">
                      <h3 className="mb-2 font-headline text-lg font-bold text-on-surface">Molecular Weight Distribution</h3>
                      <p className="mb-6 text-xs text-on-surface-variant">Frequency across filtered dataset</p>
                      <div className="relative flex h-48 items-end gap-1 border-b border-l ghost-border px-4 pb-1 pt-4">
                        {histogram.length ? histogram.map((bin) => (
                          <div key={bin.range} title={`${bin.range}: ${Number(bin.count).toLocaleString()}`} className="w-full rounded-t-sm bg-primary/60 transition-colors hover:bg-primary" style={{ height: `${Math.max(2, Number(bin.count || 0) / chartMax * 100)}%` }} />
                        )) : <p className="absolute inset-0 flex items-center justify-center text-xs text-on-surface-variant">No histogram data available</p>}
                        {histogram.length > 0 && <><div className="absolute -bottom-6 left-0 font-mono text-[10px] text-on-surface-variant">{histogram[0].range}</div><div className="absolute -bottom-6 right-0 font-mono text-[10px] text-on-surface-variant">{histogram[histogram.length - 1].range}</div></>}
                      </div>
                    </div>
                    <div className="glass-panel relative overflow-hidden rounded-xl p-6">
                      <h3 className="mb-2 font-headline text-lg font-bold text-on-surface">Scaffold Frequency</h3>
                      <p className="mb-6 text-xs text-on-surface-variant">Top structural alerts in dataset</p>
                      <div className="flex h-48 flex-col justify-center gap-3">
                        {scaffolds.length ? scaffolds.slice(0, 4).map((item) => (
                          <div key={item.name} className="flex items-center gap-3">
                            <span className="w-24 truncate text-right font-mono text-xs text-on-surface-variant">{item.name}</span>
                            <div className="h-3 flex-1 overflow-hidden rounded-full bg-surface-container-highest">
                              <div className="h-full bg-gradient-to-r from-primary to-primary-container" style={{ width: `${Math.min(100, Number(item.percentage || 0) / scaffoldMax * 100)}%` }} />
                            </div>
                            <span className="w-10 text-right font-mono text-xs text-on-surface">{Number(item.percentage || 0).toFixed(1)}%</span>
                          </div>
                        )) : <p className="text-center text-xs text-on-surface-variant">No scaffold frequency data available</p>}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <section className="glass-panel min-h-[520px] rounded-xl p-6 lg:p-8">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b ghost-border pb-4">
                <div>
                  <h1 className="font-headline text-2xl font-bold text-on-surface">{section}</h1>
                  <p className="mt-1 text-sm text-on-surface-variant">Live data from the CardioSense dataset API.</p>
                </div>
                {sectionLoading && <span role="status" className="text-sm text-on-surface-variant">Loading...</span>}
              </div>
              {sectionError && <p role="alert" className="mb-4 text-sm text-error">{sectionError}</p>}
              {actionError && <p role="alert" className="mb-4 text-sm text-error">{actionError}</p>}

              {section === 'Toxicity Indices' && toxicityIndices && (
                <div className="space-y-8">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {(['toxic', 'safe'] as const).map((key) => (
                      <div key={key} className="rounded-lg border border-outline-variant/20 bg-surface-container-highest/40 p-5">
                        <h2 className="mb-4 font-headline text-lg font-semibold capitalize text-on-surface">{key} descriptor averages</h2>
                        <div className="grid grid-cols-2 gap-3 text-sm">
                          <span className="text-on-surface-variant">Samples</span><strong>{Number(toxicityIndices.descriptors?.[key]?.count || 0).toLocaleString()}</strong>
                          <span className="text-on-surface-variant">Molecular weight</span><strong>{compact(toxicityIndices.descriptors?.[key]?.mw)}</strong>
                          <span className="text-on-surface-variant">LogP</span><strong>{compact(toxicityIndices.descriptors?.[key]?.logp)}</strong>
                          <span className="text-on-surface-variant">TPSA</span><strong>{compact(toxicityIndices.descriptors?.[key]?.tpsa)} Å²</strong>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead><tr className="border-b ghost-border text-xs uppercase tracking-widest text-on-surface-variant"><th className="px-4 py-3">Structural alert</th><th className="px-4 py-3 text-right">Occurrences</th><th className="px-4 py-3 text-right">Toxic rate</th></tr></thead>
                      <tbody className="divide-y divide-outline-variant/20">
                        {(toxicityIndices.alerts || []).map((item: any) => <tr key={item.name}><td className="px-4 py-3">{item.name}</td><td className="px-4 py-3 text-right">{Number(item.count || 0).toLocaleString()}</td><td className="px-4 py-3 text-right">{(Number(item.toxic_rate || 0) * 100).toFixed(1)}%</td></tr>)}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {section === 'Chemical Library' && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead><tr className="border-b ghost-border text-xs uppercase tracking-widest text-on-surface-variant"><th className="px-4 py-3">Scaffold SMILES</th><th className="px-4 py-3 text-right">Compounds</th><th className="px-4 py-3 text-right">Toxic</th></tr></thead>
                    <tbody className="divide-y divide-outline-variant/20">
                      {chemicalLibrary.map((item: any) => <tr key={item.scaffold}><td className="max-w-[700px] truncate px-4 py-3 font-mono text-xs" title={item.scaffold}>{item.scaffold}</td><td className="px-4 py-3 text-right">{Number(item.count || 0).toLocaleString()}</td><td className="px-4 py-3 text-right text-error">{Number(item.toxic_pct || 0).toFixed(1)}%</td></tr>)}
                    </tbody>
                  </table>
                  {!sectionLoading && !chemicalLibrary.length && <p className="py-8 text-center text-sm text-on-surface-variant">No scaffold records available.</p>}
                </div>
              )}

              {section === 'Saved Queries' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap gap-3">
                    <input value={queryName} onChange={(event) => setQueryName(event.target.value)} placeholder="Name this filter set" className="min-w-0 flex-1 rounded-lg border border-outline-variant/30 bg-surface-container-lowest px-4 py-2 text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:outline-none" />
                    <button type="button" onClick={saveQuery} className="rounded-lg bg-primary-container px-4 py-2 text-sm font-semibold text-on-primary">Save current filters</button>
                  </div>
                  <div className="divide-y divide-outline-variant/20">
                    {savedQueries.map((saved: any, index: number) => (
                      <div key={saved.id || saved.name || index} className="flex flex-wrap items-center justify-between gap-3 py-4">
                        <div><h3 className="font-semibold text-on-surface">{saved.name}</h3><p className="mt-1 text-xs text-on-surface-variant">{saved.timestamp ? new Date(saved.timestamp).toLocaleString() : 'Saved filter set'}</p></div>
                        <div className="flex gap-2"><button type="button" onClick={() => applySavedQuery(saved)} className="rounded border border-primary/30 px-3 py-1.5 text-xs text-primary hover:bg-primary/10">Apply</button><button type="button" onClick={() => deleteSavedQuery(saved.name)} className="rounded border border-error/30 px-3 py-1.5 text-xs text-error hover:bg-error/10">Delete</button></div>
                      </div>
                    ))}
                    {!sectionLoading && !savedQueries.length && <p className="py-8 text-center text-sm text-on-surface-variant">No saved queries yet.</p>}
                  </div>
                </div>
              )}

              {section === 'Lab Notes' && (
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                  <div className="space-y-3 lg:col-span-1">
                    <input value={noteTitle} onChange={(event) => setNoteTitle(event.target.value)} placeholder="Note title" className="w-full rounded-lg border border-outline-variant/30 bg-surface-container-lowest px-4 py-2 text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:outline-none" />
                    <textarea value={noteText} onChange={(event) => setNoteText(event.target.value)} placeholder="Research note..." className="h-36 w-full resize-y rounded-lg border border-outline-variant/30 bg-surface-container-lowest px-4 py-3 text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:outline-none" />
                    <div className="flex gap-2"><button type="button" onClick={saveNote} className="rounded-lg bg-primary-container px-4 py-2 text-sm font-semibold text-on-primary">{editingNoteTitle ? 'Update note' : 'Save note'}</button>{editingNoteTitle && <button type="button" onClick={() => { setEditingNoteTitle(null); setNoteTitle(''); setNoteText(''); }} className="rounded-lg border border-outline-variant/30 px-4 py-2 text-sm text-on-surface-variant">Cancel</button>}</div>
                  </div>
                  <div className="divide-y divide-outline-variant/20 lg:col-span-2">
                    {notes.map((note: any, index: number) => (
                      <article key={note.id || note.title || index} className="py-4">
                        <div className="flex items-start justify-between gap-3"><h3 className="font-semibold text-on-surface">{note.title}</h3><div className="flex gap-2"><button type="button" onClick={() => { setEditingNoteTitle(note.title); setNoteTitle(note.title); setNoteText(note.text); }} className="text-xs text-primary hover:underline">Edit</button><button type="button" onClick={() => deleteNote(note.title)} className="text-xs text-error hover:underline">Delete</button></div></div>
                        <p className="mt-2 whitespace-pre-wrap text-sm text-on-surface-variant">{note.text}</p>
                        <p className="mt-2 text-xs text-outline">{note.timestamp ? new Date(note.timestamp).toLocaleString() : ''}</p>
                      </article>
                    ))}
                    {!sectionLoading && !notes.length && <p className="py-8 text-center text-sm text-on-surface-variant">No lab notes yet.</p>}
                  </div>
                </div>
              )}
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
