<!-- TopNavBar (from JSON) -->
<header className="fixed top-0 w-full z-50 md:w-[calc(100%-16rem)] bg-[#0e1322]/80 backdrop-blur-xl shadow-[0px_20px_40px_rgba(40,223,181,0.05)] bg-gradient-to-b from-[#161b2b] to-transparent h-px h-16">
<div className="flex justify-between items-center px-8 h-16 w-full h-full">
<div className="flex items-center gap-8">
<!-- Mobile Brand -->
<h2 className="md:hidden text-xl font-bold text-[#46f1c5] tracking-tighter font-['Manrope'] tracking-tight">CardioPredict AI</h2>
<!-- Search (Left) -->
<div className="hidden lg:flex items-center bg-surface-container-low rounded-lg px-3 py-2 border border-outline-variant/20 focus-within:border-primary/50 transition-colors w-64">
<span className="material-symbols-outlined text-on-surface-variant text-sm mr-2" data-icon="search">search</span>
<input className="bg-transparent border-none text-sm text-on-surface focus:ring-0 w-full placeholder-on-surface-variant/50 p-0 font-body" placeholder="Search models or runs..." type="text"/>
</div>
</div>
<!-- Navigation Links (Hidden on Mobile) -->

<!-- Trailing Actions -->
<div className="flex items-center gap-4">
<button className="text-on-surface-variant hover:text-[#46f1c5] transition-colors duration-300 cursor-pointer active:scale-95">
<span className="material-symbols-outlined" data-icon="notifications">notifications</span>
</button>
<button className="text-on-surface-variant hover:text-[#46f1c5] transition-colors duration-300 cursor-pointer active:scale-95">
<span className="material-symbols-outlined" data-icon="settings">settings</span>
</button>
<div className="w-8 h-8 rounded-full bg-surface-container-highest border border-outline-variant/30 overflow-hidden cursor-pointer active:scale-95 ml-2">
<img alt="Researcher Profile" className="w-full h-full object-cover" data-alt="professional headshot of female scientist in modern lab lighting" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAXeBTPGCw8n-FVpiIikLL3TIR-bysR0NxzZOaCqNjaEV7b8NcSe48KDnFvs8blZ2KzZcn8WgsA9SaRoyXLDlSoXx1TPc8nmD7kw41-iY_vpZarDSEU16nosJOrMgQZ7ZZ1yeyTJQoCVEScGOy8HklPUXS6h_JU2zI8D8Kjcr1cuze-Mtl79TPyN4sWd9CkekPPk2iFRiZppoxoBI7Hb8OuXrYo4RFVwshadg0dQGzMaSAZl0YJ8qx7Xnc1902_naWQe3kFbnheoFuc"/>
</div>
</div>
</div>
</header>
<!-- Content Area -->
<div className="flex-1 px-4 md:px-12 pt-24 pb-24 max-w-7xl mx-auto w-full flex flex-col gap-10">
<!-- Page Header & Tabs -->
<div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-outline-variant/20 pb-4">
<div>
<p className="font-label text-primary text-xs uppercase tracking-widest mb-2 flex items-center gap-2">
<span className="w-2 h-2 rounded-full bg-primary inline-block"></span>
                        CardioSense AI
                    </p>
<h1 className="font-headline text-3xl md:text-4xl font-extrabold tracking-tight text-on-surface">Model Performance</h1>
</div>
<div className="flex gap-1 bg-surface-container-low p-1 rounded-lg border border-outline-variant/10">
<button className="px-4 py-2 text-sm font-label text-on-surface-variant hover:text-on-surface transition-colors rounded">Training Metrics</button>
<button className="px-4 py-2 text-sm font-label font-bold text-on-surface bg-surface-container-high rounded shadow-[0px_4px_10px_rgba(40,223,181,0.05)] border border-outline-variant/20">Test Metrics</button>
<button className="px-4 py-2 text-sm font-label text-on-surface-variant hover:text-on-surface transition-colors rounded">Cross-Validation</button>
</div>
</div>
<!-- 1. Grid of 3 Model Cards -->
<section className="grid grid-cols-1 md:grid-cols-3 gap-6">
<!-- Transformer (Winner) -->
<div className="bg-surface-container-low/70 backdrop-blur-md rounded-xl border-t border-l border-primary/30 p-6 relative shadow-[0px_20px_40px_rgba(40,223,181,0.08)] overflow-hidden group">
<div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none"></div>
<div className="flex justify-between items-start mb-6 relative z-10">
<div>
<div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-primary/10 border border-primary/20 text-primary font-label text-[10px] uppercase tracking-wider mb-3">
<span className="material-symbols-outlined text-[14px]" data-icon="emoji_events" data-weight="fill">emoji_events</span>
                                Winner
                            </div>
<h3 className="font-headline text-xl font-bold text-on-surface tracking-tight">Transformer</h3>
</div>
<span className="material-symbols-outlined text-primary text-3xl opacity-50" data-icon="memory">memory</span>
</div>
<div className="grid grid-cols-2 gap-3 relative z-10">
<div className="bg-surface-container-highest p-3 rounded-lg border-l-2 border-primary">
<p className="font-label text-[10px] text-on-surface-variant uppercase tracking-wider mb-1">Accuracy</p>
<p className="font-headline text-lg font-bold text-primary">0.94</p>
</div>
<div className="bg-surface-container-highest p-3 rounded-lg border-l-2 border-primary/50">
<p className="font-label text-[10px] text-on-surface-variant uppercase tracking-wider mb-1">ROC-AUC</p>
<p className="font-headline text-lg font-bold text-on-surface">0.96</p>
</div>
<div className="bg-surface-container-highest p-2 rounded-lg">
<p className="font-label text-[10px] text-on-surface-variant uppercase tracking-wider mb-1">F1 Score</p>
<p className="font-headline text-sm font-semibold text-on-surface">0.92</p>
</div>
<div className="bg-surface-container-highest p-2 rounded-lg">
<p className="font-label text-[10px] text-on-surface-variant uppercase tracking-wider mb-1">Precision</p>
<p className="font-headline text-sm font-semibold text-on-surface">0.93</p>
</div>
<div className="bg-surface-container-highest p-2 rounded-lg col-span-2">
<p className="font-label text-[10px] text-on-surface-variant uppercase tracking-wider mb-1">Recall</p>
<p className="font-headline text-sm font-semibold text-on-surface">0.91</p>
</div>
</div>
</div>
<!-- Random Forest -->
<div className="bg-surface-container-low/70 backdrop-blur-md rounded-xl border-t border-l border-outline-variant/20 p-6 relative">
<div className="flex justify-between items-start mb-6">
<div>
<div className="h-6 mb-3"></div> <!-- Spacer for alignment -->
<h3 className="font-headline text-xl font-bold text-on-surface-variant tracking-tight group-hover:text-on-surface transition-colors">Random Forest</h3>
</div>
<span className="material-symbols-outlined text-outline-variant text-3xl" data-icon="park">park</span>
</div>
<div className="grid grid-cols-2 gap-3">
<div className="bg-surface-container-highest p-3 rounded-lg border-l-2 border-outline-variant/30">
<p className="font-label text-[10px] text-outline uppercase tracking-wider mb-1">Accuracy</p>
<p className="font-headline text-lg font-bold text-on-surface-variant">0.88</p>
</div>
<div className="bg-surface-container-highest p-3 rounded-lg border-l-2 border-outline-variant/30">
<p className="font-label text-[10px] text-outline uppercase tracking-wider mb-1">ROC-AUC</p>
<p className="font-headline text-lg font-bold text-on-surface-variant">0.89</p>
</div>
<div className="bg-surface-container-highest p-2 rounded-lg opacity-70">
<p className="font-label text-[10px] text-outline uppercase tracking-wider mb-1">F1 Score</p>
<p className="font-headline text-sm font-semibold text-on-surface-variant">0.85</p>
</div>
<div className="bg-surface-container-highest p-2 rounded-lg opacity-70">
<p className="font-label text-[10px] text-outline uppercase tracking-wider mb-1">Precision</p>
<p className="font-headline text-sm font-semibold text-on-surface-variant">0.86</p>
</div>
<div className="bg-surface-container-highest p-2 rounded-lg col-span-2 opacity-70">
<p className="font-label text-[10px] text-outline uppercase tracking-wider mb-1">Recall</p>
<p className="font-headline text-sm font-semibold text-on-surface-variant">0.84</p>
</div>
</div>
</div>
<!-- XGBoost -->
<div className="bg-surface-container-low/70 backdrop-blur-md rounded-xl border-t border-l border-outline-variant/20 p-6 relative">
<div className="flex justify-between items-start mb-6">
<div>
<div className="h-6 mb-3"></div> <!-- Spacer for alignment -->
<h3 className="font-headline text-xl font-bold text-on-surface-variant tracking-tight group-hover:text-on-surface transition-colors">XGBoost</h3>
</div>
<span className="material-symbols-outlined text-outline-variant text-3xl" data-icon="account_tree">account_tree</span>
</div>
<div className="grid grid-cols-2 gap-3">
<div className="bg-surface-container-highest p-3 rounded-lg border-l-2 border-outline-variant/30">
<p className="font-label text-[10px] text-outline uppercase tracking-wider mb-1">Accuracy</p>
<p className="font-headline text-lg font-bold text-on-surface-variant">0.90</p>
</div>
<div className="bg-surface-container-highest p-3 rounded-lg border-l-2 border-outline-variant/30">
<p className="font-label text-[10px] text-outline uppercase tracking-wider mb-1">ROC-AUC</p>
<p className="font-headline text-lg font-bold text-on-surface-variant">0.91</p>
</div>
<div className="bg-surface-container-highest p-2 rounded-lg opacity-70">
<p className="font-label text-[10px] text-outline uppercase tracking-wider mb-1">F1 Score</p>
<p className="font-headline text-sm font-semibold text-on-surface-variant">0.87</p>
</div>
<div className="bg-surface-container-highest p-2 rounded-lg opacity-70">
<p className="font-label text-[10px] text-outline uppercase tracking-wider mb-1">Precision</p>
<p className="font-headline text-sm font-semibold text-on-surface-variant">0.88</p>
</div>
<div className="bg-surface-container-highest p-2 rounded-lg col-span-2 opacity-70">
<p className="font-label text-[10px] text-outline uppercase tracking-wider mb-1">Recall</p>
<p className="font-headline text-sm font-semibold text-on-surface-variant">0.86</p>
</div>
</div>
</div>
</section>
<!-- 2. Performance Curves Panel -->
<section className="bg-surface-container-low/70 backdrop-blur-xl rounded-xl border-t border-l border-outline-variant/15 p-8">
<div className="flex justify-between items-center mb-8">
<div>
<h2 className="font-headline text-2xl font-bold tracking-tight text-on-surface">Performance Curves</h2>
<p className="font-body text-sm text-on-surface-variant mt-1">Receiver Operating Characteristic (ROC)</p>
</div>
<div className="flex gap-4">
<div className="flex items-center gap-2">
<div className="w-3 h-0.5 bg-primary rounded"></div>
<span className="font-label text-xs text-on-surface-variant">Transformer</span>
</div>
<div className="flex items-center gap-2">
<div className="w-3 h-0.5 bg-outline-variant rounded"></div>
<span className="font-label text-xs text-on-surface-variant">XGBoost</span>
</div>
<div className="flex items-center gap-2">
<div className="w-3 h-0.5 bg-outline-variant/50 rounded"></div>
<span className="font-label text-xs text-on-surface-variant">Random Forest</span>
</div>
</div>
</div>
<!-- Chart Mockup Container -->
<div className="relative w-full h-[400px] border-l border-b border-outline-variant/20 p-4">
<!-- Grid Lines -->
<div className="absolute inset-0 flex flex-col justify-between pl-4 pb-4 pointer-events-none">
<div className="w-full h-px bg-outline-variant/10"></div>
<div className="w-full h-px bg-outline-variant/10"></div>
<div className="w-full h-px bg-outline-variant/10"></div>
<div className="w-full h-px bg-outline-variant/10"></div>
<div className="w-full h-px bg-outline-variant/10"></div>
</div>
<!-- Y-Axis Labels -->
<div className="absolute left-[-30px] top-0 bottom-4 flex flex-col justify-between text-[10px] font-label text-outline">
<span>1.0</span>
<span>0.75</span>
<span>0.5</span>
<span>0.25</span>
<span>0.0</span>
</div>
<!-- X-Axis Labels -->
<div className="absolute bottom-[-24px] left-4 right-0 flex justify-between text-[10px] font-label text-outline">
<span>0.0</span>
<span>0.25</span>
<span>0.5</span>
<span>0.75</span>
<span>1.0</span>
</div>
<!-- SVG Curves Mockup -->
<svg className="w-full h-full absolute inset-0 pl-4 pb-4 overflow-visible" preserveaspectratio="none" viewbox="0 0 100 100">
<!-- Diagonal baseline -->
<line className="text-outline-variant/30" stroke="currentColor" stroke-dasharray="2 2" stroke-width="0.5" x1="0" x2="100" y1="100" y2="0"></line>
<!-- Random Forest Line (Lowest) -->
<path className="text-outline-variant/50" d="M 0 100 C 10 60, 40 25, 100 10" fill="none" stroke="currentColor" stroke-width="1.5"></path>
<!-- XGBoost Line (Middle) -->
<path className="text-outline-variant" d="M 0 100 C 5 50, 30 15, 100 8" fill="none" stroke="currentColor" stroke-width="1.5"></path>
<!-- Transformer Line (Winner) -->
<path className="text-primary drop-shadow-[0_0_8px_rgba(70,241,197,0.5)]" d="M 0 100 C 2 30, 15 5, 100 2" fill="none" stroke="currentColor" stroke-width="3"></path>
</svg>
<!-- Axis Titles -->
<div className="absolute -left-12 top-1/2 -translate-y-1/2 -rotate-90 text-xs font-label text-on-surface-variant tracking-widest uppercase">True Positive Rate</div>
<div className="absolute -bottom-10 left-1/2 -translate-x-1/2 text-xs font-label text-on-surface-variant tracking-widest uppercase">False Positive Rate</div>
</div>
<div className="h-12"></div> <!-- Bottom Spacer for axis labels -->
</section>
<!-- 3. Confusion Matrices -->
<section>
<h2 className="font-headline text-2xl font-bold tracking-tight text-on-surface mb-6">Confusion Matrices</h2>
<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
<!-- Transformer Matrix -->
<div className="bg-surface-container-highest/50 rounded-xl p-5 border border-primary/20">
<h4 className="font-label text-sm font-semibold text-primary mb-4 text-center">Transformer</h4>
<div className="grid grid-cols-3 grid-rows-3 gap-1 w-full max-w-[200px] mx-auto text-xs font-body text-center">
<!-- Headers -->
<div></div>
<div className="text-outline mb-1">Pred 0</div>
<div className="text-outline mb-1">Pred 1</div>
<!-- Row 0 -->
<div className="text-outline flex items-center justify-end pr-2">Act 0</div>
<div className="bg-primary/80 text-on-primary-fixed font-bold py-3 rounded-sm">1,245</div>
<div className="bg-primary/10 text-primary py-3 rounded-sm border border-primary/20">42</div>
<!-- Row 1 -->
<div className="text-outline flex items-center justify-end pr-2">Act 1</div>
<div className="bg-primary/10 text-primary py-3 rounded-sm border border-primary/20">38</div>
<div className="bg-primary/90 text-on-primary-fixed font-bold py-3 rounded-sm">890</div>
</div>
</div>
<!-- XGBoost Matrix -->
<div className="bg-surface-container-highest/50 rounded-xl p-5 border border-outline-variant/20">
<h4 className="font-label text-sm font-semibold text-on-surface-variant mb-4 text-center">XGBoost</h4>
<div className="grid grid-cols-3 grid-rows-3 gap-1 w-full max-w-[200px] mx-auto text-xs font-body text-center">
<!-- Headers -->
<div></div>
<div className="text-outline mb-1">Pred 0</div>
<div className="text-outline mb-1">Pred 1</div>
<!-- Row 0 -->
<div className="text-outline flex items-center justify-end pr-2">Act 0</div>
<div className="bg-surface-bright text-on-surface font-bold py-3 rounded-sm">1,180</div>
<div className="bg-surface-container-low text-on-surface-variant py-3 rounded-sm border border-outline-variant/20">107</div>
<!-- Row 1 -->
<div className="text-outline flex items-center justify-end pr-2">Act 1</div>
<div className="bg-surface-container-low text-on-surface-variant py-3 rounded-sm border border-outline-variant/20">122</div>
<div className="bg-surface-bright text-on-surface font-bold py-3 rounded-sm">806</div>
</div>
</div>
<!-- Random Forest Matrix -->
<div className="bg-surface-container-highest/50 rounded-xl p-5 border border-outline-variant/20">
<h4 className="font-label text-sm font-semibold text-on-surface-variant mb-4 text-center">Random Forest</h4>
<div className="grid grid-cols-3 grid-rows-3 gap-1 w-full max-w-[200px] mx-auto text-xs font-body text-center">
<!-- Headers -->
<div></div>
<div className="text-outline mb-1">Pred 0</div>
<div className="text-outline mb-1">Pred 1</div>
<!-- Row 0 -->
<div className="text-outline flex items-center justify-end pr-2">Act 0</div>
<div className="bg-surface-bright/70 text-on-surface font-bold py-3 rounded-sm">1,120</div>
<div className="bg-surface-container-low text-on-surface-variant py-3 rounded-sm border border-outline-variant/20">167</div>
<!-- Row 1 -->
<div className="text-outline flex items-center justify-end pr-2">Act 1</div>
<div className="bg-surface-container-low text-on-surface-variant py-3 rounded-sm border border-outline-variant/20">189</div>
<div className="bg-surface-bright/70 text-on-surface font-bold py-3 rounded-sm">739</div>
</div>
</div>
</div>
</section>
</div>