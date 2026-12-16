<!-- Header -->
<header className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6 relative z-10">
<div>
<a className="text-primary font-label text-sm uppercase tracking-widest flex items-center mb-6 hover:text-primary-container transition-colors w-max" href="#">
<span className="material-symbols-outlined mr-2 text-base">arrow_back</span> Back to Workspace
                </a>
<h1 className="font-headline text-5xl md:text-6xl font-extrabold tracking-[-0.02em] text-inverse-surface leading-none">Dofetilide</h1>
<div className="mt-4 flex items-center gap-3">
<span className="bg-surface-container-highest border border-outline-variant/20 px-3 py-1.5 rounded text-xs font-mono text-on-surface-variant">SMILES: CN(C)CC1=CC=C(C=C1)S(=O)(=O)NC2=CC=CC=C2</span>
<span className="bg-surface-container-high text-on-surface-variant border border-outline-variant/10 px-3 py-1.5 rounded text-xs uppercase tracking-widest font-semibold">Target: hERG Channel</span>
</div>
</div>
<div className="text-right">
<p className="font-label text-sm text-on-surface-variant uppercase tracking-widest">Analysis ID</p>
<p className="font-mono text-inverse-surface mt-1 border-b border-primary/30 pb-1">TX-992-ALPHA</p>
</div>
</header>
<!-- Central Focus & Grid (Bento Layout) -->
<div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 mb-8 relative z-10">
<!-- Verdict Card (Span 4) -->
<div className="lg:col-span-4 bg-surface-container-low/80 backdrop-blur-xl rounded-[2rem] p-8 border-t border-l border-white/5 relative overflow-hidden flex flex-col justify-center items-center shadow-[0px_20px_40px_rgba(40,223,181,0.02)]">
<!-- Red Ambient Glow -->
<div className="absolute -top-20 -right-20 w-64 h-64 bg-error/10 rounded-full blur-[80px]"></div>
<!-- 85% Confidence Ring Gauge -->
<div className="relative w-48 h-48 mb-8 mt-4">
<svg className="w-full h-full transform -rotate-90" viewbox="0 0 100 100">
<!-- Track -->
<circle className="text-surface-container-lowest" cx="50" cy="50" fill="none" r="45" stroke="currentColor" stroke-width="4"></circle>
<!-- Value -->
<circle className="text-error" cx="50" cy="50" fill="none" r="45" stroke="currentColor" stroke-dasharray="282.7" stroke-dashoffset="42.4" stroke-linecap="round" stroke-width="4" style="filter: drop-shadow(0px 0px 8px rgba(255,180,171,0.5));"></circle>
</svg>
<div className="absolute inset-0 flex flex-col items-center justify-center">
<span className="font-headline text-5xl font-black text-error tracking-tighter">85<span className="text-2xl">%</span></span>
<span className="font-label text-[10px] uppercase tracking-[0.2em] text-error/80 mt-1">Confidence</span>
</div>
</div>
<!-- Verdict Badge -->
<div className="flex items-center gap-3 bg-error-container/20 px-8 py-4 rounded-full border border-error/30 z-10 shadow-[0_0_40px_rgba(255,180,171,0.15)] w-full justify-center">
<span className="material-symbols-outlined text-error text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>warning</span>
<span className="font-headline font-bold text-error tracking-widest text-lg uppercase">Cardiotoxic</span>
</div>
</div>
<!-- Metrics Grid (Span 8) -->
<div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
<!-- Metric 1: hERG Risk -->
<div className="bg-surface-container-high/60 backdrop-blur-xl rounded-[1.5rem] p-6 lg:p-8 border-t border-l border-white/5 flex flex-col justify-between shadow-[0px_10px_20px_rgba(0,0,0,0.2)]">
<div className="flex justify-between items-start">
<span className="font-label text-on-surface-variant text-xs uppercase tracking-widest font-semibold flex items-center gap-2">
<span className="material-symbols-outlined text-sm text-error/80">favorite</span> hERG Risk Score
                        </span>
<span className="material-symbols-outlined text-outline-variant">info</span>
</div>
<div className="mt-8 flex items-baseline gap-3">
<span className="font-headline text-5xl font-light text-inverse-surface tracking-tighter">0.92</span>
<span className="text-error font-label text-sm uppercase tracking-widest font-bold bg-error/10 px-2 py-1 rounded">High</span>
</div>
</div>
<!-- Metric 2: QT Prolongation -->
<div className="bg-surface-container-high/60 backdrop-blur-xl rounded-[1.5rem] p-6 lg:p-8 border-t border-l border-white/5 flex flex-col justify-between shadow-[0px_10px_20px_rgba(0,0,0,0.2)]">
<div className="flex justify-between items-start">
<span className="font-label text-on-surface-variant text-xs uppercase tracking-widest font-semibold flex items-center gap-2">
<span className="material-symbols-outlined text-sm text-error/80">monitor_heart</span> QT Prolongation Risk
                        </span>
</div>
<div className="mt-8 flex items-baseline gap-2">
<span className="font-headline text-5xl font-light text-error tracking-tighter">+45</span>
<span className="text-on-surface-variant font-label text-sm uppercase tracking-widest">ms</span>
</div>
</div>
<!-- Metric 3: IC50 Estimate -->
<div className="bg-surface-container-high/60 backdrop-blur-xl rounded-[1.5rem] p-6 lg:p-8 border-t border-l border-white/5 flex flex-col justify-between shadow-[0px_10px_20px_rgba(0,0,0,0.2)]">
<div className="flex justify-between items-start">
<span className="font-label text-on-surface-variant text-xs uppercase tracking-widest font-semibold flex items-center gap-2">
<span className="material-symbols-outlined text-sm text-primary/80">science</span> IC50 Estimate
                        </span>
</div>
<div className="mt-8 flex items-baseline gap-2">
<span className="font-headline text-5xl font-light text-inverse-surface tracking-tighter">12.5</span>
<span className="text-on-surface-variant font-label text-sm uppercase tracking-widest">nM</span>
</div>
</div>
<!-- Metric 4: Safety Margin -->
<div className="bg-surface-container-high/60 backdrop-blur-xl rounded-[1.5rem] p-6 lg:p-8 border-t border-l border-white/5 flex flex-col justify-between shadow-[0px_10px_20px_rgba(0,0,0,0.2)] relative overflow-hidden">
<div className="flex justify-between items-start z-10 relative">
<span className="font-label text-on-surface-variant text-xs uppercase tracking-widest font-semibold flex items-center gap-2">
<span className="material-symbols-outlined text-sm text-error/80">health_and_safety</span> Safety Margin (Cmax)
                        </span>
</div>
<div className="mt-8 z-10 relative">
<div className="flex items-baseline gap-2 mb-3">
<span className="font-headline text-5xl font-light text-error tracking-tighter">&lt; 30x</span>
</div>
<div className="w-full bg-surface-container-lowest h-1.5 rounded-full overflow-hidden">
<div className="bg-gradient-to-r from-error-container to-error h-full w-[15%]"></div>
</div>
</div>
</div>
</div>
</div>
<!-- Main Layout: Split Section -->
<div className="grid grid-cols-1 xl:grid-cols-2 gap-8 lg:gap-12 mb-16 relative z-10">
<!-- Left: 2D Molecular Structure Preview -->
<div className="flex flex-col">
<h3 className="font-headline text-xl font-bold text-inverse-surface mb-6 flex items-center gap-2">
<span className="material-symbols-outlined text-primary">view_in_ar</span> Structural Attention Heatmap
                </h3>
<div className="flex-1 bg-surface-container-low/50 backdrop-blur-xl rounded-[2rem] p-6 lg:p-10 border-t border-l border-white/5 relative flex items-center justify-center min-h-[400px]">
<!-- Placeholder Image for Map/Structure -->
<div className="absolute inset-4 bg-surface-container-highest/20 rounded-[1.5rem] overflow-hidden">
<img alt="Molecular structure diagram" className="w-full h-full object-cover opacity-60 mix-blend-screen" data-alt="2D molecular structure diagram of Dofetilide on dark minimalist background, clinical glowing neon red spots highlighting toxic functional groups, high contrast scientific UI aesthetic" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDqdhRzFp04vXLnMGGAt2Ev5BG3VCOU_XT_LM4ZwliBvNONSJrb0gJucR_pqGCdGaQspssvLOEMb6mTUYs1iyGGf4FTnqNLS3saY8pgSYadh4AESCg9ydpwDPlR37i6jL6EGqZL7UF0FmYW5ewK1YVkrfMeSK65xgLJNE__NWhV5Qj4hSst5s6B6iT7QPuce3IfW3jnj_njZzry3a9iXLu1NuDSIEFxfXUQhRoW2qOBd8EfzeH68ALqR7sQxMAO1xYWpKpMUxxxkRbY"/>
<!-- Vignette Overlay -->
<div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-surface-dim/40 to-surface-dim/90 pointer-events-none"></div>
</div>
<!-- Overlay Controls (Decorative) -->
<div className="absolute bottom-10 right-10 flex flex-col gap-2 z-10">
<button className="w-10 h-10 rounded-full bg-surface-container-highest border border-outline-variant/30 flex items-center justify-center text-on-surface hover:text-primary transition-colors">
<span className="material-symbols-outlined text-sm">zoom_in</span>
</button>
<button className="w-10 h-10 rounded-full bg-surface-container-highest border border-outline-variant/30 flex items-center justify-center text-on-surface hover:text-primary transition-colors">
<span className="material-symbols-outlined text-sm">zoom_out</span>
</button>
</div>
</div>
</div>
<!-- Right: SHAP Values Bar Chart -->
<div className="flex flex-col">
<div className="flex justify-between items-end mb-6">
<h3 className="font-headline text-xl font-bold text-inverse-surface flex items-center gap-2">
<span className="material-symbols-outlined text-primary">bar_chart</span> Feature Contributions
                    </h3>
<span className="font-label text-xs text-on-surface-variant uppercase tracking-widest border border-outline-variant/20 px-2 py-1 rounded">SHAP Values</span>
</div>
<div className="flex-1 bg-surface-container-low/50 backdrop-blur-xl rounded-[2rem] p-8 lg:p-10 border-t border-l border-white/5 flex flex-col justify-center gap-8">
<!-- Feature 1 -->
<div className="flex items-center gap-6">
<div className="w-40 text-right font-label text-sm font-medium text-on-surface-variant truncate">Sulfonamide Group</div>
<div className="flex-1 h-8 bg-surface-container-lowest rounded overflow-hidden relative border border-outline-variant/10">
<div className="absolute top-0 left-0 h-full bg-gradient-to-r from-error-container to-error" style="width: 85%;"></div>
</div>
<div className="w-16 text-right font-mono text-sm text-error font-bold">+0.42</div>
</div>
<!-- Feature 2 -->
<div className="flex items-center gap-6">
<div className="w-40 text-right font-label text-sm font-medium text-on-surface-variant truncate">LogP (Lipophilicity)</div>
<div className="flex-1 h-8 bg-surface-container-lowest rounded overflow-hidden relative border border-outline-variant/10">
<div className="absolute top-0 left-0 h-full bg-gradient-to-r from-error-container to-error opacity-80" style="width: 60%;"></div>
</div>
<div className="w-16 text-right font-mono text-sm text-error/80 font-bold">+0.28</div>
</div>
<!-- Feature 3 -->
<div className="flex items-center gap-6">
<div className="w-40 text-right font-label text-sm font-medium text-on-surface-variant truncate">Molecular Weight</div>
<div className="flex-1 h-8 bg-surface-container-lowest rounded overflow-hidden relative border border-outline-variant/10">
<div className="absolute top-0 left-0 h-full bg-gradient-to-r from-error-container to-error opacity-60" style="width: 35%;"></div>
</div>
<div className="w-16 text-right font-mono text-sm text-error/60 font-bold">+0.15</div>
</div>
<!-- Feature 4 (Protective/Negative impact) -->
<div className="flex items-center gap-6 mt-4 pt-4 border-t border-outline-variant/10">
<div className="w-40 text-right font-label text-sm font-medium text-on-surface-variant truncate">Polar Surface Area</div>
<div className="flex-1 h-8 bg-surface-container-lowest rounded overflow-hidden relative border border-outline-variant/10">
<!-- Displayed from left to right for visual alignment, but colored primary to indicate safe/negative contribution -->
<div className="absolute top-0 left-0 h-full bg-gradient-to-r from-primary-container/20 to-primary/60" style="width: 25%;"></div>
</div>
<div className="w-16 text-right font-mono text-sm text-primary font-bold">-0.10</div>
</div>
</div>
</div>
</div>
<!-- Bottom Actions -->
<div className="mt-auto pt-8 border-t border-outline-variant/10 flex flex-wrap items-center gap-4 relative z-10">
<button className="bg-gradient-to-br from-primary to-primary-container text-on-primary font-headline font-bold px-8 py-4 rounded-lg shadow-[0px_20px_40px_rgba(40,223,181,0.08)] hover:shadow-[0px_25px_50px_rgba(40,223,181,0.15)] hover:-translate-y-0.5 transition-all flex items-center gap-3">
<span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>download</span>
                Download Report
            </button>
<button className="bg-transparent border border-outline-variant/30 text-primary font-headline font-semibold px-6 py-4 rounded-lg hover:bg-surface-container-low transition-colors flex items-center gap-3 ml-auto md:ml-0">
<span className="material-symbols-outlined">compare_arrows</span>
                Compare with Another Drug
            </button>
<button className="bg-transparent border border-outline-variant/30 text-primary font-headline font-semibold px-6 py-4 rounded-lg hover:bg-surface-container-low transition-colors flex items-center gap-3">
<span className="material-symbols-outlined">3d_rotation</span>
                View in 3D
            </button>
</div>