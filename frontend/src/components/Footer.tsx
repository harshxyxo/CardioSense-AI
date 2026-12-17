import React from 'react';
import { Link } from 'react-router-dom';

const links = [
  ['Terms of Service', '/terms'],
  ['Privacy Policy', '/privacy'],
  ['Methodology', '/about'],
  ['Documentation', '/docs'],
] as const;

export default function Footer() {
  return (
    <footer className="relative z-10 mt-auto w-full border-t border-[#3b4a44]/15 bg-[#090e1c] py-16">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-8 px-8 text-center md:flex-row md:px-12 md:text-left">
        <div className="font-body text-lg font-bold text-white opacity-80">CardioSense AI</div>
        <div className="font-body text-xs tracking-wide text-slate-500">
          © {new Date().getFullYear()} CardioSense AI. Academic research project.
          <div className="mt-1">For research use only. Not medical advice.</div>
        </div>
        <nav aria-label="Footer navigation" className="flex flex-wrap justify-center gap-6">
          {links.map(([label, path]) => (
            <Link
              key={path}
              to={path}
              className="font-body text-xs tracking-wide text-slate-500 opacity-70 transition-colors hover:text-white hover:opacity-100"
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
