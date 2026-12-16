<!-- Hero Section -->
<section className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
<div className="lg:col-span-7 space-y-8 pr-0 lg:pr-12">
<div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-outline-variant/30 bg-surface-container-low/50">
<span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
<span className="font-label text-xs uppercase tracking-widest text-on-surface-variant font-medium">Core Architecture</span>
</div>
<h1 className="font-headline text-5xl md:text-6xl font-extrabold tracking-tighter leading-[1.1] text-on-surface">
                    Predictive Intelligence at the <span className="bg-gradient-to-br from-primary to-primary-container bg-clip-text text-transparent">Molecular Level</span>
</h1>
<p className="font-body text-lg text-on-surface-variant leading-relaxed max-w-2xl">
                    Our methodology combines advanced sequence modeling with robust molecular featurization to deliver unprecedented accuracy in cardiac toxicity prediction, transforming clinical safety paradigms.
                </p>
</div>
<div className="lg:col-span-5 relative">
<div className="glass-card rounded-xl p-8 relative overflow-hidden h-[400px] flex items-center justify-center group">
<img alt="Abstract rendering of molecular structures glowing in deep teal and navy hues, representing computational biology." className="absolute inset-0 w-full h-full object-cover opacity-40 mix-blend-screen group-hover:scale-105 transition-transform duration-1000" data-alt="Abstract rendering of molecular structures glowing in deep teal and navy hues, representing computational biology." src="https://lh3.googleusercontent.com/aida-public/AB6AXuCgtCTGEG2WhKs0KqJmHkwza50aR7gnBy5CephNaR_2irloa6xRSSSuqpbntR_NIrOmKfe1b6D3-akib83sG2CnrYmvhvHgO_3nNzorRTq-MuVXGu8OTJ6AtKagw8LP3WgzGLphVM-L9HLCyAXEp7MbYp1qREOOS_P7ipg2KeCG4HooG3elfCo-3-drZ5237-HWBlksKlcQ3tExT_8t2oG_70r1b2BqFbFqrskV6rEyBQDU_Fv2_wpz5BrEYlkH4EUxxGj966c1o5AZ"/>
<div className="absolute inset-0 bg-gradient-to-br from-surface-container-low/80 to-surface-container-highest/90"></div>
<!-- Decorative overlay elements -->
<div className="absolute top-4 left-4 font-label text-xs text-primary/70 tracking-widest uppercase">Target: hERG</div>
<div className="absolute bottom-4 right-4 flex gap-1">
<span className="block w-1 h-4 bg-primary/40 rounded-full"></span>
<span className="block w-1 h-6 bg-primary/60 rounded-full"></span>
<span className="block w-1 h-3 bg-primary/40 rounded-full"></span>
<span className="block w-1 h-8 bg-primary rounded-full"></span>
</div>
<span className="material-symbols-outlined text-7xl text-primary/80 relative z-10" style="font-variation-settings: 'wght' 200;">science</span>
</div>
</div>
</section>
<!-- Metrics Highlights -->
<section className="grid grid-cols-1 md:grid-cols-2 gap-8">
<div className="bg-surface-container-low rounded-xl p-10 flex flex-col justify-between border border-outline-variant/10 relative overflow-hidden group">
<div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full group-hover:scale-110 transition-transform duration-500"></div>
<div className="flex justify-between items-start mb-12">
<h3 className="font-headline text-xl font-bold text-on-surface tracking-tight">Predictive Accuracy</h3>
<span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>analytics</span>
</div>
<div>
<div className="font-headline text-6xl md:text-7xl font-extrabold text-on-surface tracking-tighter mb-2">0.91</div>
<div className="font-label text-sm uppercase tracking-widest text-primary font-medium">ROC-AUC Score</div>
</div>
</div>
<div className="glass-card rounded-xl p-10 flex flex-col justify-between relative overflow-hidden group">
<div className="absolute top-0 right-0 w-32 h-32 bg-tertiary/5 rounded-bl-full group-hover:scale-110 transition-transform duration-500"></div>
<div className="flex justify-between items-start mb-12 relative z-10">
<h3 className="font-headline text-xl font-bold text-on-surface tracking-tight">Model Reliability</h3>
<span className="material-symbols-outlined text-tertiary-fixed-dim" style={{ fontVariationSettings: "'FILL' 1" }}>troubleshoot</span>
</div>
<div className="relative z-10">
<div className="font-headline text-6xl md:text-7xl font-extrabold bg-gradient-to-br from-tertiary-fixed to-tertiary bg-clip-text text-transparent tracking-tighter mb-2">0.87</div>
<div className="font-label text-sm uppercase tracking-widest text-tertiary-fixed-dim font-medium">F1 Score</div>
</div>
</div>
</section>
<!-- Vertical Timeline: Pipeline -->
<section className="relative">
<div className="mb-16">
<h2 className="font-headline text-3xl md:text-4xl font-extrabold tracking-tighter text-on-surface mb-4">Inference Pipeline</h2>
<p className="font-body text-on-surface-variant max-w-2xl">A deterministic, multi-stage architecture designed for high-throughput clinical evaluation.</p>
</div>
<div className="relative pl-6 md:pl-12 border-l border-outline-variant/30 space-y-16">
<!-- Step 1 -->
<div className="relative group">
<div className="absolute -left-[29px] md:-left-[53px] w-6 h-6 rounded-full bg-surface border-2 border-outline-variant group-hover:border-primary transition-colors flex items-center justify-center">
<div className="w-2 h-2 rounded-full bg-outline-variant group-hover:bg-primary transition-colors"></div>
</div>
<div className="flex flex-col md:flex-row gap-6 md:gap-12 items-start md:items-center">
<div className="bg-surface-container-high w-16 h-16 rounded-xl flex items-center justify-center shrink-0 border border-outline-variant/20 shadow-[0px_10px_20px_rgba(0,0,0,0.2)]">
<span className="material-symbols-outlined text-2xl text-on-surface-variant">keyboard</span>
</div>
<div>
<h4 className="font-headline text-xl font-bold text-on-surface mb-2">Input SMILES</h4>
<p className="font-body text-sm text-on-surface-variant leading-relaxed">
                                Ingestion of raw chemical notation.<br/>
                                Standardized string representation of molecular structure.
                            </p>
</div>
</div>
</div>
<!-- Step 2 -->
<div className="relative group">
<div className="absolute -left-[29px] md:-left-[53px] w-6 h-6 rounded-full bg-surface border-2 border-outline-variant group-hover:border-primary transition-colors flex items-center justify-center">
<div className="w-2 h-2 rounded-full bg-outline-variant group-hover:bg-primary transition-colors"></div>
</div>
<div className="flex flex-col md:flex-row gap-6 md:gap-12 items-start md:items-center">
<div className="bg-surface-container-high w-16 h-16 rounded-xl flex items-center justify-center shrink-0 border border-outline-variant/20 shadow-[0px_10px_20px_rgba(0,0,0,0.2)]">
<span className="material-symbols-outlined text-2xl text-on-surface-variant">join_inner</span>
</div>
<div>
<h4 className="font-headline text-xl font-bold text-on-surface mb-2">Molecular Featurization (RDKit)</h4>
<p className="font-body text-sm text-on-surface-variant leading-relaxed">
                                Converting strings to high-dimensional numerical descriptors.<br/>
                                Extraction of key physiochemical properties.
                            </p>
</div>
</div>
</div>
<!-- Step 3 -->
<div className="relative group">
<div className="absolute -left-[29px] md:-left-[53px] w-6 h-6 rounded-full bg-surface border-2 border-outline-variant group-hover:border-primary transition-colors flex items-center justify-center">
<div className="w-2 h-2 rounded-full bg-outline-variant group-hover:bg-primary transition-colors"></div>
</div>
<div className="flex flex-col md:flex-row gap-6 md:gap-12 items-start md:items-center">
<div className="bg-surface-container-high w-16 h-16 rounded-xl flex items-center justify-center shrink-0 border border-outline-variant/20 shadow-[0px_10px_20px_rgba(0,0,0,0.2)]">
<span className="material-symbols-outlined text-2xl text-on-surface-variant">balance</span>
</div>
<div>
<h4 className="font-headline text-xl font-bold text-on-surface mb-2">SMOTE Balancing</h4>
<p className="font-body text-sm text-on-surface-variant leading-relaxed">
                                Addressing class imbalance in underlying training distributions.<br/>
                                Synthetic minority over-sampling for robust decision boundaries.
                            </p>
</div>
</div>
</div>
<!-- Step 4 -->
<div className="relative group">
<div className="absolute -left-[29px] md:-left-[53px] w-6 h-6 rounded-full bg-surface border-2 border-primary shadow-[0_0_10px_rgba(70,241,197,0.5)] flex items-center justify-center">
<div className="w-2 h-2 rounded-full bg-primary"></div>
</div>
<div className="flex flex-col md:flex-row gap-6 md:gap-12 items-start md:items-center">
<div className="bg-surface-container-highest w-16 h-16 rounded-xl flex items-center justify-center shrink-0 border border-primary/30 ambient-glow">
<span className="material-symbols-outlined text-2xl text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>memory</span>
</div>
<div>
<h4 className="font-headline text-xl font-bold text-on-surface mb-2">Transformer Encoding</h4>
<p className="font-body text-sm text-on-surface-variant leading-relaxed">
                                Deep learning sequence modeling via multi-head self-attention.<br/>
                                Capturing complex spatial dependencies within the molecule.
                            </p>
</div>
</div>
</div>
<!-- Step 5 -->
<div className="relative group">
<div className="absolute -left-[29px] md:-left-[53px] w-6 h-6 rounded-full bg-surface border-2 border-outline-variant group-hover:border-primary transition-colors flex items-center justify-center">
<div className="w-2 h-2 rounded-full bg-outline-variant group-hover:bg-primary transition-colors"></div>
</div>
<div className="flex flex-col md:flex-row gap-6 md:gap-12 items-start md:items-center">
<div className="bg-surface-container-high w-16 h-16 rounded-xl flex items-center justify-center shrink-0 border border-outline-variant/20 shadow-[0px_10px_20px_rgba(0,0,0,0.2)]">
<span className="material-symbols-outlined text-2xl text-on-surface-variant">monitor_heart</span>
</div>
<div>
<h4 className="font-headline text-xl font-bold text-on-surface mb-2">Cardiac Toxicity Prediction</h4>
<p className="font-body text-sm text-on-surface-variant leading-relaxed">
                                Final inference generation via feed-forward dense layers.<br/>
                                Binary classification of hERG liability risk.
                            </p>
</div>
</div>
</div>
<!-- Step 6 -->
<div className="relative group">
<div className="absolute -left-[29px] md:-left-[53px] w-6 h-6 rounded-full bg-surface border-2 border-outline-variant group-hover:border-primary transition-colors flex items-center justify-center">
<div className="w-2 h-2 rounded-full bg-outline-variant group-hover:bg-primary transition-colors"></div>
</div>
<div className="flex flex-col md:flex-row gap-6 md:gap-12 items-start md:items-center">
<div className="bg-surface-container-high w-16 h-16 rounded-xl flex items-center justify-center shrink-0 border border-outline-variant/20 shadow-[0px_10px_20px_rgba(0,0,0,0.2)]">
<span className="material-symbols-outlined text-2xl text-on-surface-variant">visibility</span>
</div>
<div>
<h4 className="font-headline text-xl font-bold text-on-surface mb-2">Attention Explanation</h4>
<p className="font-body text-sm text-on-surface-variant leading-relaxed">
                                Atom-level risk mapping for clinical interpretability.<br/>
                                Visualizing substructures driving the toxicity prediction.
                            </p>
</div>
</div>
</div>
</div>
</section>
<!-- Architecture Diagram -->
<section className="glass-card rounded-2xl p-8 md:p-16">
<div className="text-center mb-12">
<h2 className="font-headline text-3xl font-extrabold tracking-tight text-on-surface mb-4">Transformer Block Architecture</h2>
<p className="font-body text-on-surface-variant text-sm uppercase tracking-widest">Simplified Representation</p>
</div>
<div className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-8 max-w-4xl mx-auto">
<!-- Input -->
<div className="bg-surface-container-highest px-6 py-4 rounded-lg border border-outline-variant/30 text-center w-full md:w-auto">
<span className="font-label text-sm text-on-surface font-medium">Input Embeddings</span>
</div>
<span className="material-symbols-outlined text-outline md:rotate-270 md:-rotate-90">arrow_downward</span>
<!-- Multi-Head Attention -->
<div className="bg-surface-container-low px-6 py-4 rounded-lg border border-primary/30 shadow-[0_0_15px_rgba(70,241,197,0.1)] text-center w-full md:w-auto relative">
<div className="absolute -top-2 -right-2 w-4 h-4 bg-primary rounded-full blur-[2px]"></div>
<span className="font-label text-sm text-primary font-medium">Multi-Head Attention</span>
</div>
<span className="material-symbols-outlined text-outline md:-rotate-90">arrow_downward</span>
<!-- Feed Forward -->
<div className="bg-surface-container-highest px-6 py-4 rounded-lg border border-outline-variant/30 text-center w-full md:w-auto">
<span className="font-label text-sm text-on-surface font-medium">Feed Forward</span>
</div>
<span className="material-symbols-outlined text-outline md:-rotate-90">arrow_downward</span>
<!-- Output -->
<div className="bg-surface-container-highest px-6 py-4 rounded-lg border border-outline-variant/30 text-center w-full md:w-auto">
<span className="font-label text-sm text-on-surface font-medium">Output Probabilities</span>
</div>
</div>
</section>