import React from 'react';
import { Link } from 'react-router-dom';

export default function Privacy() {
  const email = import.meta.env.VITE_SUPPORT_EMAIL as string | undefined;

  return (
    <article className="relative z-10 mx-auto w-full max-w-5xl px-6 py-12 md:px-12">
      <header className="glass-panel mb-8 rounded-2xl p-8 md:p-12">
        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
          <span className="material-symbols-outlined">shield_lock</span>
        </div>
        <p className="mb-3 font-label text-xs font-semibold uppercase tracking-[0.2em] text-primary">CardioSense AI</p>
        <h1 className="font-headline text-4xl font-extrabold tracking-tight text-on-surface md:text-5xl">Privacy Policy</h1>
        <p className="mt-4 max-w-3xl leading-relaxed text-on-surface-variant">
          This page explains the information handled by the CardioSense AI demonstration.
        </p>
      </header>

      <div className="space-y-6">
        <section className="glass-panel rounded-2xl p-6 md:p-8">
          <h2 className="font-headline text-xl font-bold text-on-surface">Information processed</h2>
          <p className="mt-3 leading-relaxed text-on-surface-variant">
            CardioSense AI has no accounts and does not collect personal account data. Submitted SMILES strings and generated prediction results may be stored in MongoDB to provide Study History.
          </p>
        </section>

        <section className="glass-panel rounded-2xl p-6 md:p-8">
          <h2 className="font-headline text-xl font-bold text-on-surface">Use and sharing</h2>
          <p className="mt-3 leading-relaxed text-on-surface-variant">
            Submitted chemistry data and results are used to operate the application and its database. They are not sold or shared by the application.
          </p>
        </section>

        <section className="glass-panel rounded-2xl p-6 md:p-8">
          <h2 className="font-headline text-xl font-bold text-on-surface">Retention and contact</h2>
          <p className="mt-3 leading-relaxed text-on-surface-variant">
            Prediction history is retained by the application database until removed by an available application feature or its operator.
            {' '}
            {email
              ? <>For privacy questions, contact <a className="text-primary underline decoration-primary/40 underline-offset-4 hover:text-primary-fixed" href={`mailto:${email}`}>{email}</a>.</>
              : 'No support email is configured.'}
          </p>
        </section>

        <section className="glass-panel rounded-2xl p-6 md:p-8">
          <h2 className="font-headline text-xl font-bold text-on-surface">More information</h2>
          <p className="mt-3 leading-relaxed text-on-surface-variant">
            Review the <Link className="text-primary underline decoration-primary/40 underline-offset-4 hover:text-primary-fixed" to="/terms">Terms of Service</Link> and the <Link className="text-primary underline decoration-primary/40 underline-offset-4 hover:text-primary-fixed" to="/docs">documentation</Link> for intended-use details.
          </p>
        </section>
      </div>
    </article>
  );
}
