import React from 'react';
import { Link } from 'react-router-dom';

export default function Terms() {
  return (
    <article className="relative z-10 mx-auto w-full max-w-5xl px-6 py-12 md:px-12">
      <header className="glass-panel mb-8 rounded-2xl p-8 md:p-12">
        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
          <span className="material-symbols-outlined">gavel</span>
        </div>
        <p className="mb-3 font-label text-xs font-semibold uppercase tracking-[0.2em] text-primary">CardioSense AI</p>
        <h1 className="font-headline text-4xl font-extrabold tracking-tight text-on-surface md:text-5xl">Terms of Service</h1>
        <p className="mt-4 max-w-3xl leading-relaxed text-on-surface-variant">
          Please read these terms before using the CardioSense AI research application.
        </p>
      </header>

      <div className="space-y-6">
        <section className="glass-panel rounded-2xl p-6 md:p-8">
          <h2 className="font-headline text-xl font-bold text-on-surface">Research and educational use</h2>
          <p className="mt-3 leading-relaxed text-on-surface-variant">
            CardioSense AI is an academic demonstration for research and education. Its predictions are computational estimates, not diagnoses, treatment recommendations, or clinical advice.
          </p>
        </section>

        <section className="glass-panel rounded-2xl border-l-2 border-error/50 p-6 md:p-8">
          <h2 className="font-headline text-xl font-bold text-on-surface">No clinical or regulatory use</h2>
          <p className="mt-3 leading-relaxed text-on-surface-variant">
            Do not use the application or its outputs to make medical, clinical, regulatory, or patient-care decisions. Outputs may be incomplete or incorrect and require independent expert review.
          </p>
        </section>

        <section className="glass-panel rounded-2xl p-6 md:p-8">
          <h2 className="font-headline text-xl font-bold text-on-surface">Availability and warranty</h2>
          <p className="mt-3 leading-relaxed text-on-surface-variant">
            The application is provided for demonstration purposes without a warranty of accuracy, availability, or fitness for a particular purpose. Access and features may change as the research project evolves.
          </p>
        </section>

        <section className="glass-panel rounded-2xl p-6 md:p-8">
          <h2 className="font-headline text-xl font-bold text-on-surface">Related information</h2>
          <p className="mt-3 leading-relaxed text-on-surface-variant">
            See the <Link className="text-primary underline decoration-primary/40 underline-offset-4 hover:text-primary-fixed" to="/about">methodology</Link> and <Link className="text-primary underline decoration-primary/40 underline-offset-4 hover:text-primary-fixed" to="/docs">documentation</Link> for information about the models, data, and limitations.
          </p>
        </section>
      </div>
    </article>
  );
}
