import React, { FormEvent, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const links = [
  ['Home', '/home'],
  ['Dashboard', '/dashboard/performance'],
  ['Molecular Analysis', '/predict'],
  ['Study History', '/history'],
  ['Documentation', '/docs'],
] as const;

export default function TopNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    navigate(`/explore?q=${encodeURIComponent(query)}`);
  };

  return (
    <header className="z-30 flex h-16 shrink-0 items-center justify-between border-b border-[#3b4a44]/15 bg-[#0e1322]/80 px-8 shadow-[0px_20px_40px_rgba(40,223,181,0.08)] backdrop-blur-md">
      <div className="flex min-w-0 items-center gap-8">
        <Link to="/home" className="shrink-0 font-headline text-xl font-extrabold tracking-tighter text-primary">
          CardioSense AI
        </Link>
        <nav aria-label="Main navigation" className="hidden items-center gap-2 lg:flex">
          {links.map(([label, path]) => {
            const active = location.pathname === path || (path === '/home' && location.pathname === '/');
            return (
              <Link
                key={path}
                to={path}
                aria-current={active ? 'page' : undefined}
                className={`rounded-lg px-3 py-2 font-headline text-sm font-semibold tracking-tight transition-all duration-300 ${
                  active
                    ? 'border-b-2 border-primary text-primary'
                    : 'text-slate-400 hover:bg-[#25293a]/50 hover:text-slate-200'
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
      <form onSubmit={submitSearch} role="search" className="hidden w-64 items-center rounded-lg border border-outline-variant/20 bg-surface-container-low px-3 py-2 transition-colors focus-within:border-primary/50 lg:flex">
        <span className="material-symbols-outlined mr-2 text-sm text-on-surface-variant">search</span>
        <input
          aria-label="Search compounds"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search SMILES or compounds..."
          className="w-full border-none bg-transparent p-0 font-body text-sm text-on-surface placeholder-on-surface-variant/50 focus:ring-0"
        />
      </form>
    </header>
  );
}
