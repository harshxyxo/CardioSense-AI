<header className="mb-12">
<h1 className="font-headline text-4xl font-bold tracking-tight text-white mb-2">Synthetic Minority Over-sampling</h1>
<p className="text-on-surface-variant max-w-2xl text-lg font-body">Balancing cardiovascular toxicity datasets to mitigate predictive model bias.</p>
</header>
<!-- Dashboard Grid -->
<div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
<!-- Left Panel: Before SMOTE -->
<div className="lg:col-span-3 space-y-6">
<div className="glass-card rounded-xl p-6 ambient-shadow">
<div className="flex items-center justify-between mb-6">
<h2 className="font-headline text-lg font-semibold text-on-surface">Before SMOTE</h2>
<span className="px-2.5 py-1 rounded-full bg-surface-container-highest text-xs font-medium text-outline">Imbalanced</span>
</div>
<!-- Pseudo Donut Chart -->
<div className="relative w-48 h-48 mx-auto mb-8 flex items-center justify-center">
<svg className="w-full h-full transform -rotate-90" viewbox="0 0 100 100">
<circle cx="50" cy="50" fill="transparent" r="40" stroke="#2b3040" stroke-width="12"></circle>
<circle className="transition-all duration-1000" cx="50" cy="50" fill="transparent" r="40" stroke="#ffb4ab" stroke-dasharray="251.2" stroke-dashoffset="221.056" stroke-width="12"></circle> <!-- 12% -->
</svg>
<div className="absolute inset-0 flex flex-col items-center justify-center text-center">
<span className="text-2xl font-bold font-headline text-white">12%</span>
<span className="text-xs text-error font-medium">Toxic</span>
</div>
</div>
<div className="space-y-4">
<div className="flex justify-between items-center p-3 rounded-lg bg-surface-container-highest/50 border border-outline-variant/10">
<span className="text-sm text-on-surface-variant">Total Samples</span>
<span className="font-headline font-semibold text-white">1,200</span>
</div>
<div className="flex justify-between items-center p-3 rounded-lg bg-surface-container-highest/50 border border-outline-variant/10">
<div className="flex items-center gap-2">
<div className="w-2 h-2 rounded-full bg-inverse-on-surface"></div>
<span className="text-sm text-on-surface-variant">Safe</span>
</div>
<span className="font-headline font-semibold text-white">1,056</span>
</div>
<div className="flex justify-between items-center p-3 rounded-lg bg-surface-container-highest/50 border border-outline-variant/10">
<div className="flex items-center gap-2">
<div className="w-2 h-2 rounded-full bg-error"></div>
<span className="text-sm text-on-surface-variant">Toxic</span>
</div>
<span className="font-headline font-semibold text-error">144</span>
</div>
</div>
</div>
</div>
<!-- Center Panel: PCA Scatter Plot -->
<div className="lg:col-span-6 space-y-6">
<div className="glass-card rounded-xl p-6 h-full flex flex-col relative overflow-hidden">
<!-- Controls Overlay -->
<div className="flex justify-between items-center mb-6 relative z-10">
<h2 className="font-headline text-lg font-semibold text-on-surface">2D PCA Reduction</h2>
<div className="flex p-1 bg-surface-container-highest rounded-lg border border-outline-variant/20">
<button className="px-4 py-1.5 rounded-md bg-primary/10 text-primary text-sm font-medium transition-colors">SMOTE</button>
<button className="px-4 py-1.5 rounded-md text-on-surface-variant hover:text-on-surface text-sm font-medium transition-colors">Borderline</button>
<button className="px-4 py-1.5 rounded-md text-on-surface-variant hover:text-on-surface text-sm font-medium transition-colors">ADASYN</button>
</div>
</div>
<!-- Plot Area (Simulated) -->
<div className="flex-1 relative min-h-[400px] border border-outline-variant/10 rounded-lg bg-surface-container-lowest/50 mt-4 overflow-hidden flex items-center justify-center">
<!-- Grid lines -->
<div className="absolute inset-0 bg-[linear-gradient(to_right,#2b3040_1px,transparent_1px),linear-gradient(to_bottom,#2b3040_1px,transparent_1px)] bg-[size:40px_40px] opacity-20"></div>
<!-- Axis -->
<div className="absolute left-10 top-0 bottom-10 w-px bg-outline-variant/40"></div>
<div className="absolute left-10 right-0 bottom-10 h-px bg-outline-variant/40"></div>
<span className="absolute left-2 top-1/2 -rotate-90 text-xs text-outline font-label">Principal Component 2</span>
<span className="absolute bottom-2 left-1/2 -translate-x-1/2 text-xs text-outline font-label">Principal Component 1</span>
<!-- Data Points (Abstract representation) -->
<div className="absolute inset-10">
<!-- Safe cluster (Blue/Greyish) -->
<div className="absolute top-[20%] left-[20%] w-32 h-32 rounded-full bg-inverse-on-surface/20 blur-xl"></div>
<!-- Original Toxic cluster (Red) -->
<div className="absolute top-[60%] left-[60%] w-20 h-20 rounded-full bg-error/20 blur-xl"></div>
<!-- Synthetic Toxic cluster (Orange/Teal glow) -->
<div className="absolute top-[50%] left-[70%] w-24 h-24 rounded-full bg-tertiary-container/20 blur-xl"></div>
<!-- Plot points would go here, simulating a few -->
<div className="absolute top-[30%] left-[30%] w-1.5 h-1.5 rounded-full bg-inverse-on-surface"></div>
<div className="absolute top-[35%] left-[25%] w-1.5 h-1.5 rounded-full bg-inverse-on-surface"></div>
<div className="absolute top-[25%] left-[35%] w-1.5 h-1.5 rounded-full bg-inverse-on-surface"></div>
<div className="absolute top-[65%] left-[65%] w-1.5 h-1.5 rounded-full bg-error"></div>
<div className="absolute top-[62%] left-[68%] w-1.5 h-1.5 rounded-full bg-error"></div>
<div className="absolute top-[55%] left-[75%] w-1.5 h-1.5 rounded-full border border-tertiary-container bg-transparent"></div>
<div className="absolute top-[50%] left-[70%] w-1.5 h-1.5 rounded-full border border-tertiary-container bg-transparent"></div>
<div className="absolute top-[58%] left-[68%] w-1.5 h-1.5 rounded-full border border-tertiary-container bg-transparent"></div>
</div>
</div>
<!-- Legend -->
<div className="flex gap-6 mt-6 justify-center">
<div className="flex items-center gap-2">
<div className="w-2.5 h-2.5 rounded-full bg-inverse-on-surface"></div>
<span className="text-xs text-on-surface-variant font-medium">Original Safe</span>
</div>
<div className="flex items-center gap-2">
<div className="w-2.5 h-2.5 rounded-full bg-error"></div>
<span className="text-xs text-on-surface-variant font-medium">Original Toxic</span>
</div>
<div className="flex items-center gap-2">
<div className="w-2.5 h-2.5 rounded-full border-2 border-tertiary-container bg-transparent"></div>
<span className="text-xs text-on-surface-variant font-medium">Synthetic Toxic</span>
</div>
</div>
</div>
</div>
<!-- Right Panel: After SMOTE -->
<div className="lg:col-span-3 space-y-6">
<div className="glass-card rounded-xl p-6 ambient-shadow relative overflow-hidden">
<!-- Subtle gradient glow -->
<div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/10 rounded-full blur-3xl pointer-events-none"></div>
<div className="flex items-center justify-between mb-6 relative z-10">
<h2 className="font-headline text-lg font-semibold text-primary">After SMOTE</h2>
<span className="px-2.5 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-xs font-medium">Balanced</span>
</div>
<!-- Pseudo Donut Chart -->
<div className="relative w-48 h-48 mx-auto mb-8 flex items-center justify-center">
<svg className="w-full h-full transform -rotate-90 drop-shadow-[0_0_15px_rgba(70,241,197,0.2)]" viewbox="0 0 100 100">
<circle cx="50" cy="50" fill="transparent" r="40" stroke="#2b3040" stroke-width="12"></circle>
<circle className="transition-all duration-1000" cx="50" cy="50" fill="transparent" r="40" stroke="url(#primary-gradient)" stroke-dasharray="251.2" stroke-dashoffset="125.6" stroke-width="12"></circle> <!-- 50% -->
<defs>
<lineargradient id="primary-gradient" x1="0%" x2="100%" y1="0%" y2="100%">
<stop offset="0%" stop-color="#46f1c5"></stop>
<stop offset="100%" stop-color="#00d4aa"></stop>
</lineargradient>
</defs>
</svg>
<div className="absolute inset-0 flex flex-col items-center justify-center text-center">
<span className="text-2xl font-bold font-headline text-primary">50%</span>
<span className="text-xs text-primary-container font-medium">Distribution</span>
</div>
</div>
<div className="space-y-4 relative z-10">
<div className="flex justify-between items-center p-3 rounded-lg bg-surface-container-highest/80 border border-primary/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
<span className="text-sm text-on-surface-variant">Total Samples</span>
<span className="font-headline font-semibold text-white">2,112</span>
</div>
<div className="flex justify-between items-center p-3 rounded-lg bg-surface-container-highest/80 border border-outline-variant/20">
<div className="flex items-center gap-2">
<div className="w-2 h-2 rounded-full bg-inverse-on-surface"></div>
<span className="text-sm text-on-surface-variant">Safe</span>
</div>
<span className="font-headline font-semibold text-white">1,056</span>
</div>
<div className="flex justify-between items-center p-3 rounded-lg bg-surface-container-highest/80 border border-primary/20 bg-gradient-to-r from-surface-container-highest to-primary/5">
<div className="flex items-center gap-2">
<div className="w-2 h-2 rounded-full bg-primary shadow-[0_0_8px_rgba(70,241,197,0.8)]"></div>
<span className="text-sm text-primary">Toxic (Augmented)</span>
</div>
<span className="font-headline font-semibold text-primary">1,056</span>
</div>
</div>
</div>
<!-- Action Card -->
<div className="glass-card rounded-xl p-5 border border-outline-variant/30 flex justify-between items-center hover:bg-surface-container-high transition-colors cursor-pointer group">
<div>
<h3 className="font-headline text-sm font-semibold text-white group-hover:text-primary transition-colors">Apply Model Training</h3>
<p className="text-xs text-outline mt-1">Use balanced dataset</p>
</div>
<span className="material-symbols-outlined text-outline group-hover:text-primary transition-colors group-hover:translate-x-1 transform duration-200">arrow_forward</span>
</div>
</div>
</div>