<!-- Header Section -->
<div className="mb-12">
<h1 className="font-headline text-4xl md:text-5xl font-extrabold tracking-tight text-on-surface mb-2">Drug Interaction Modeler</h1>
<p className="font-body text-on-surface-variant text-sm md:text-base max-w-2xl">Analyze polypharmacy cardiac risks by evaluating synergistic or antagonistic hERG channel blockades and QT prolongation effects.</p>
</div>
<!-- Input Section -->
<div className="flex flex-col lg:flex-row items-center gap-6 lg:gap-8 mb-16">
<!-- Drug A Card -->
<div className="glass-card rounded-xl p-6 w-full lg:w-1/2 relative overflow-hidden group">
<div className="absolute -right-10 -top-10 w-32 h-32 bg-primary/5 rounded-full blur-3xl group-hover:bg-primary/10 transition-colors"></div>
<div className="flex justify-between items-start mb-6">
<div>
<h3 className="font-headline text-xl font-bold text-on-surface">Compound A</h3>
<p className="font-label text-xs uppercase tracking-wider text-outline">Primary Agent</p>
</div>
<div className="w-12 h-12 rounded-lg bg-surface-container-highest border border-outline-variant flex items-center justify-center p-1">
<img alt="Molecular structure thumbnail" className="w-full h-full object-contain opacity-70" data-alt="Small hexagonal line drawing of a chemical molecular structure in teal against a dark background, minimal, technical" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDtObl0jhQNJGe-_3otU1YcPDbVSB_nT0kaAcD57clSA8mwIW04RBfLEmJHgsqcjfjIVwR4G4v_oxdTZlzc7WoH5r-gUR0EIYCC_HPfy2qQ2JCccd-iwSi30PIPayUZ66xLemFkITF75-PZQ_SFyUyDuEbpWadJipMJibjRrCjsSJI2d-zHiiVoGuMIona1WgCY4u8qpovjgmdU8bEaqu1gFiPMmKO_IxutEybfw_TKhh1Ct68Gzm25DQxat-EzjQY8cO32l4MBQK9S"/>
</div>
</div>
<div className="space-y-4">
<div>
<label className="block font-label text-xs text-on-surface-variant mb-1 ml-1">Drug Name / ID</label>
<input className="w-full bg-surface-container-highest border-0 border-b-2 border-transparent focus:border-primary focus:ring-0 text-on-surface font-body text-sm rounded-t-lg px-4 py-3 transition-colors" type="text" value="Amiodarone"/>
</div>
<div>
<label className="block font-label text-xs text-on-surface-variant mb-1 ml-1">SMILES String</label>
<textarea className="w-full bg-surface-container-highest border-0 border-b-2 border-transparent focus:border-primary focus:ring-0 text-on-surface-variant font-mono text-xs rounded-t-lg px-4 py-3 transition-colors resize-none" rows="3">CCCCCOCC1=C(C=C(C=C1)I)C(=O)C2=CC=C(C=C2)OCCN(CC)CC.Cl</textarea>
</div>
</div>
</div>
<!-- Interaction Symbol -->
<div className="flex-shrink-0 flex items-center justify-center w-12 h-12 rounded-full bg-surface-container border border-outline-variant shadow-[0_10px_20px_rgba(0,0,0,0.5)] z-10 lg:-mx-4">
<span className="material-symbols-outlined text-on-surface-variant text-xl">add</span>
</div>
<!-- Drug B Card -->
<div className="glass-card rounded-xl p-6 w-full lg:w-1/2 relative overflow-hidden group">
<div className="absolute -left-10 -bottom-10 w-32 h-32 bg-primary/5 rounded-full blur-3xl group-hover:bg-primary/10 transition-colors"></div>
<div className="flex justify-between items-start mb-6">
<div>
<h3 className="font-headline text-xl font-bold text-on-surface">Compound B</h3>
<p className="font-label text-xs uppercase tracking-wider text-outline">Secondary Agent</p>
</div>
<div className="w-12 h-12 rounded-lg bg-surface-container-highest border border-outline-variant flex items-center justify-center p-1">
<img alt="Molecular structure thumbnail" className="w-full h-full object-contain opacity-70" data-alt="Small hexagonal line drawing of a chemical molecular structure in teal against a dark background, minimal, technical" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBgpWqjIrp5yDITFhee0--9BkjtqjD-gRtCieWTJS4MvFcOTNpX4iNVbr6qYSkMQHImWMss1je_BKoZvJaDSRRXYOlxZH_0gyd8DsYSVJH8RhHag1S2CSvgysS-Nantu2l-rLIA-E1JXdUWTfZt6lKo_YVF6Jkm1zeruyxwWPJ8UEsk0eNOpQ_r_8FlCYRKVhYo9cI1Pa0y245WqgBlwbxuZTs2NQ4kTkK1gTsFOu-ughZs57erlS1A6BA9l6aaimNIPeeWMCCbAx94"/>
</div>
</div>
<div className="space-y-4">
<div>
<label className="block font-label text-xs text-on-surface-variant mb-1 ml-1">Drug Name / ID</label>
<input className="w-full bg-surface-container-highest border-0 border-b-2 border-transparent focus:border-primary focus:ring-0 text-on-surface font-body text-sm rounded-t-lg px-4 py-3 transition-colors" type="text" value="Fluconazole"/>
</div>
<div>
<label className="block font-label text-xs text-on-surface-variant mb-1 ml-1">SMILES String</label>
<textarea className="w-full bg-surface-container-highest border-0 border-b-2 border-transparent focus:border-primary focus:ring-0 text-on-surface-variant font-mono text-xs rounded-t-lg px-4 py-3 transition-colors resize-none" rows="3">C1=CC(=C(C=C1F)F)C(CN2C=NC=N2)(CN3C=NC=N3)O</textarea>
</div>
</div>
</div>
</div>
<!-- Action Area -->
<div className="flex justify-center mb-16">
<button className="bg-gradient-to-br from-primary to-primary-container text-on-primary font-headline font-extrabold text-lg px-12 py-4 rounded-xl shadow-[0_20px_40px_rgba(40,223,181,0.15)] hover:shadow-[0_20px_40px_rgba(40,223,181,0.25)] hover:scale-[1.02] transition-all duration-300 flex items-center gap-3">
<span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>analytics</span>
                Analyze Interaction
            </button>
</div>
<!-- High Risk Alert -->
<div className="mb-12 bg-error-container/10 border border-error/20 rounded-xl p-4 flex items-start gap-4 relative overflow-hidden">
<div className="absolute top-0 left-0 w-1 h-full bg-error"></div>
<span className="material-symbols-outlined text-error text-2xl mt-0.5">warning</span>
<div>
<h4 className="font-headline font-bold text-error mb-1">Severe Interaction Alert</h4>
<p className="font-body text-sm text-on-error-container">Concurrent use of Amiodarone and Fluconazole significantly increases the risk of QT interval prolongation and Torsades de Pointes. CYP3A4 inhibition by Fluconazole dramatically elevates Amiodarone serum concentrations.</p>
</div>
</div>
<!-- Results Section (Bento Grid Style) -->
<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
<!-- Central Gauge Area -->
<div className="glass-card rounded-xl p-8 lg:col-span-1 flex flex-col items-center justify-center relative">
<div className="absolute inset-0 bg-error/5 blur-2xl rounded-full scale-75"></div>
<div className="relative z-10 text-center">
<h3 className="font-label text-sm uppercase tracking-widest text-outline mb-6">Combined Cardiac Risk</h3>
<div className="relative w-48 h-48 mb-4">
<!-- Abstract SVG Gauge -->
<svg className="w-full h-full transform -rotate-90" viewbox="0 0 100 100">
<circle cx="50" cy="50" fill="none" r="45" stroke="rgba(59, 74, 68, 0.3)" stroke-width="8"></circle>
<circle className="transition-all duration-1000" cx="50" cy="50" fill="none" r="45" stroke="#ffb4ab" stroke-dasharray="282.7" stroke-dashoffset="30" stroke-width="8"></circle>
</svg>
<div className="absolute inset-0 flex flex-col items-center justify-center">
<span className="font-headline text-5xl font-black text-on-surface tracking-tighter">92</span>
<span className="font-label text-xs text-outline mt-1">/ 100</span>
</div>
</div>
<div className="inline-flex items-center gap-2 bg-error/10 border border-error/20 px-3 py-1.5 rounded-full mt-2">
<span className="w-2 h-2 rounded-full bg-error animate-pulse"></span>
<span className="font-headline font-bold text-xs text-error uppercase tracking-wider">Synergistic Toxicity</span>
</div>
</div>
</div>
<!-- Metrics & Visualization -->
<div className="lg:col-span-2 space-y-6 flex flex-col">
<!-- Top Metrics Row -->
<div className="grid grid-cols-2 gap-6">
<div className="glass-card rounded-xl p-6">
<div className="flex items-center gap-2 mb-2">
<span className="material-symbols-outlined text-outline text-sm">monitor_heart</span>
<h4 className="font-label text-xs uppercase tracking-wider text-outline">QT Prolongation Risk</h4>
</div>
<div className="flex items-baseline gap-2">
<span className="font-headline text-3xl font-bold text-on-surface">Critical</span>
</div>
<p className="font-body text-xs text-on-surface-variant mt-2 border-t border-outline-variant/30 pt-2">+45ms projected combined increase</p>
</div>
<div className="glass-card rounded-xl p-6">
<div className="flex items-center gap-2 mb-2">
<span className="material-symbols-outlined text-outline text-sm">science</span>
<h4 className="font-label text-xs uppercase tracking-wider text-outline">hERG Blockade (IC50)</h4>
</div>
<div className="flex items-baseline gap-2">
<span className="font-headline text-3xl font-bold text-error">0.4</span>
<span className="font-label text-sm text-outline">µM</span>
</div>
<p className="font-body text-xs text-on-surface-variant mt-2 border-t border-outline-variant/30 pt-2">Potent combined inhibition</p>
</div>
</div>
<!-- Visualization Card -->
<div className="glass-card rounded-xl p-6 flex-1 flex flex-col">
<h4 className="font-headline font-bold text-sm text-on-surface mb-6">Interaction Impact Differential</h4>
<div className="flex-1 flex flex-col justify-center space-y-5">
<!-- Bar 1 -->
<div>
<div className="flex justify-between text-xs font-label mb-1">
<span className="text-on-surface-variant">Amiodarone Base Risk</span>
<span className="text-on-surface">65</span>
</div>
<div className="h-2 w-full bg-surface-container-highest rounded-full overflow-hidden">
<div className="h-full bg-secondary-container rounded-full" style="width: 65%"></div>
</div>
</div>
<!-- Bar 2 -->
<div>
<div className="flex justify-between text-xs font-label mb-1">
<span className="text-on-surface-variant">Fluconazole Base Risk</span>
<span className="text-on-surface">42</span>
</div>
<div className="h-2 w-full bg-surface-container-highest rounded-full overflow-hidden">
<div className="h-full bg-secondary-container rounded-full" style="width: 42%"></div>
</div>
</div>
<!-- Combined Bar -->
<div className="pt-4 border-t border-outline-variant/30">
<div className="flex justify-between text-xs font-label mb-1">
<span className="text-error font-bold">Combined Risk Vector</span>
<span className="text-error font-bold">92</span>
</div>
<div className="h-2.5 w-full bg-surface-container-highest rounded-full overflow-hidden flex">
<div className="h-full bg-secondary-container" style="width: 65%"></div>
<div className="h-full bg-error" style="width: 27%"></div>
</div>
<p className="text-[10px] text-outline mt-2 text-right">Red indicates synergistic non-linear risk increase</p>
</div>
</div>
</div>
</div>
</div>