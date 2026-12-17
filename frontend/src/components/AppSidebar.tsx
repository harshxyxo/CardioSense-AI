import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import apiClient from '../api/client';

const items = [
  ['Overview', '/dashboard/performance', 'query_stats'],
  ['Predictive Analytics', '/predict', 'science'],
  ['Chemical Mapping', '/viewer', 'hub'],
  ['Simulations', '/dashboard/smote', 'tune'],
  ['Safety Checker', '/interaction', 'warning'],
  ['Datasets', '/explore', 'database'],
  ['Batch Screening', '/batch', 'table_view'],
] as const;

export default function AppSidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [status, setStatus] = useState('Models: loading...');

  useEffect(() => {
    apiClient.get('/api/health').then(({ data }) => {
      const models = data?.models;
      if (!models || typeof models !== 'object') {
        setStatus('Models: status unavailable');
        return;
      }
      setStatus(`Models: RF ${models.rf ? '✓' : '✗'} XGB ${models.xgboost ? '✓' : '✗'} Transformer ${models.transformer ? '✓' : '✗'}`);
    }).catch(() => setStatus('Models: status unavailable'));
  }, []);

  const isActive = (path: string) => location.pathname === path;

  return (
    <aside className="hidden h-screen w-64 shrink-0 flex-col border-r border-[#3b4a44]/15 bg-[#090e1c] py-6 antialiased md:flex">
      <div className="mb-8 flex items-center gap-3 px-6">
        <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-lg border border-outline-variant/30 bg-surface-container-highest text-xl font-black text-primary">
          C
        </div>
        <div className="min-w-0">
          <h1 className="font-headline text-lg font-black tracking-tight text-primary">CardioSense AI</h1>
          <p className="mt-1 text-xs text-on-surface-variant">{status}</p>
        </div>
      </div>

      <div className="mb-8 px-6">
        <button
          type="button"
          onClick={() => navigate('/predict')}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-br from-primary to-primary-container px-4 py-3 font-label font-bold text-on-primary transition-opacity hover:opacity-90"
        >
          <span className="material-symbols-outlined text-lg">add</span>
          New Analysis
        </button>
      </div>

      <nav aria-label="Dashboard navigation" className="flex flex-1 flex-col gap-1">
        {items.map(([label, path, icon]) => (
          <Link
            key={path}
            to={path}
            aria-current={isActive(path) ? 'page' : undefined}
            className={`flex items-center gap-3 py-3 pl-6 pr-4 font-body text-sm transition-all duration-200 ease-in-out ${
              isActive(path)
                ? 'border-l-4 border-primary bg-gradient-to-r from-primary/10 to-transparent font-bold text-primary'
                : 'border-l-4 border-transparent text-slate-500 hover:bg-[#161b2b] hover:text-primary'
            }`}
          >
            <span className="material-symbols-outlined text-xl">{icon}</span>
            <span>{label}</span>
          </Link>
        ))}
      </nav>

      <div className="mt-auto flex flex-col gap-1 border-t border-[#3b4a44]/15 pt-4">
        <Link
          to="/docs#support"
          className="flex items-center gap-3 py-3 pl-6 pr-4 font-body text-sm text-slate-500 transition-all duration-200 ease-in-out hover:bg-[#161b2b] hover:text-primary"
        >
          <span className="material-symbols-outlined text-xl">help_center</span>
          Support
        </Link>
        <Link
          to="/docs"
          className="flex items-center gap-3 py-3 pl-6 pr-4 font-body text-sm text-slate-500 transition-all duration-200 ease-in-out hover:bg-[#161b2b] hover:text-primary"
        >
          <span className="material-symbols-outlined text-xl">menu_book</span>
          Documentation
        </Link>
      </div>
    </aside>
  );
}
