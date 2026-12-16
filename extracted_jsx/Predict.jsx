<!-- Subtle Micro-Grid Overlay for Background -->
<div className="absolute inset-0 pointer-events-none opacity-5" style="background-image: linear-gradient(to right, #3b4a44 1px, transparent 1px), linear-gradient(to bottom, #3b4a44 1px, transparent 1px); background-size: 24px 24px;"></div>
<div className="relative z-10 flex flex-col lg:flex-row gap-12">
<!-- Left Column: Chemical Input (60%) -->
<section className="lg:w-3/5 space-y-8">
<div>
<h1 className="font-headline text-4xl lg:text-5xl font-extrabold tracking-tight text-white mb-2">Chemical Input</h1>
<p className="font-body text-on-surface-variant text-sm">Enter SMILES notation or draw structure for toxicity prediction.</p>
</div>
<!-- Example Chips -->
<div className="flex flex-wrap gap-3">
<button className="bg-surface-container-high hover:bg-surface-container-highest border border-outline-variant/15 text-primary text-xs font-label px-4 py-2 rounded-full transition-colors flex items-center gap-2">
<span className="material-symbols-outlined text-[16px]">science</span> Aspirin
                    </button>
<button className="bg-surface-container-high hover:bg-surface-container-highest border border-outline-variant/15 text-primary text-xs font-label px-4 py-2 rounded-full transition-colors flex items-center gap-2">
<span className="material-symbols-outlined text-[16px]">science</span> Metoprolol
                    </button>
<button className="bg-surface-container-high hover:bg-surface-container-highest border border-outline-variant/15 text-primary text-xs font-label px-4 py-2 rounded-full transition-colors flex items-center gap-2">
<span className="material-symbols-outlined text-[16px]">science</span> Dofetilide
                    </button>
</div>
<!-- Input Area Glassmorphic Card -->
<div className="bg-surface-container-low/70 backdrop-blur-[16px] rounded-xl border-t border-l border-outline/20 p-6 relative overflow-hidden group shadow-[0px_20px_40px_rgba(40,223,181,0.03)]">
<div className="flex justify-between items-center mb-4">
<label className="font-headline text-sm font-semibold text-inverse-surface tracking-wide uppercase">SMILES String</label>
<button className="text-primary hover:text-primary-fixed text-sm font-label flex items-center gap-1 transition-colors">
<span className="material-symbols-outlined text-[18px]">draw</span> Draw Structure
                        </button>
</div>
<div className="relative">
<!-- Active indicator line -->
<div className="absolute left-0 top-0 bottom-0 w-[2px] bg-primary hidden group-focus-within:block transition-all"></div>
<textarea className="w-full bg-surface-container-highest text-primary-fixed font-mono text-sm rounded-lg p-4 pl-6 border-none focus:ring-0 resize-none h-32 focus:outline-none placeholder-outline" placeholder="Enter SMILES e.g., CC(=O)OC1=CC=CC=C1C(=O)O">CC(=O)OC1=CC=CC=C1C(=O)O</textarea>
</div>
<!-- Molecular Preview Area -->
<div className="mt-6">
<h3 className="font-headline text-xs font-semibold text-on-surface-variant tracking-wide uppercase mb-3">Molecular Preview</h3>
<div className="h-48 bg-surface-container-highest rounded-lg border border-outline-variant/15 flex items-center justify-center relative overflow-hidden">
<!-- Placeholder Graphic (Abstract Hexagon/Molecule representation) -->
<div className="absolute inset-0 opacity-20" style="background-image: radial-gradient(circle at center, #28dfb5 0%, transparent 60%);"></div>
<svg className="text-primary stroke-current fill-none" height="120" stroke-width="2" viewbox="0 0 100 100" width="120">
<polygon points="50,10 90,30 90,70 50,90 10,70 10,30"></polygon>
<line x1="50" x2="50" y1="10" y2="50"></line>
<line x1="10" x2="50" y1="30" y2="50"></line>
<line x1="90" x2="50" y1="30" y2="50"></line>
<circle className="fill-primary" cx="50" cy="50" r="4"></circle>
<circle className="fill-primary" cx="50" cy="10" r="4"></circle>
<circle className="fill-primary" cx="10" cy="30" r="4"></circle>
<circle className="fill-primary" cx="90" cy="30" r="4"></circle>
</svg>
</div>
</div>
</div>
</section>
<!-- Right Column: Analysis Settings (40%) -->
<aside className="lg:w-2/5 flex flex-col">
<div className="bg-surface-container-low/70 backdrop-blur-[16px] rounded-xl border-t border-l border-outline/20 p-8 shadow-[0px_20px_40px_rgba(40,223,181,0.05)] flex-grow flex flex-col justify-between">
<div className="space-y-8">
<h2 className="font-headline text-2xl font-bold tracking-tight text-white flex items-center gap-2 border-b border-outline-variant/15 pb-4">
<span className="material-symbols-outlined text-primary">tune</span> Analysis Settings
                        </h2>
<!-- Model Selector -->
<div className="space-y-3">
<label className="font-headline text-xs font-semibold text-on-surface-variant tracking-wide uppercase block">Prediction Model</label>
<div className="relative">
<select className="w-full bg-surface-container-highest text-white font-body text-sm rounded-lg p-3 appearance-none border border-outline-variant/15 focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none cursor-pointer">
<option value="transformer">Transformer (High Accuracy)</option>
<option value="ensemble">Ensemble (Balanced)</option>
<option value="xgboost">XGBoost (Fast)</option>
</select>
<div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-outline">
<span className="material-symbols-outlined">expand_more</span>
</div>
</div>
</div>
<!-- Confidence Slider -->
<div className="space-y-4">
<div className="flex justify-between items-center">
<label className="font-headline text-xs font-semibold text-on-surface-variant tracking-wide uppercase">Confidence Threshold</label>
<span className="font-mono text-primary text-xs">85%</span>
</div>
<input className="w-full h-1 bg-surface-container-highest rounded-lg appearance-none cursor-pointer accent-primary" max="100" min="0" type="range" value="85"/>
</div>
<!-- Toggles -->
<div className="space-y-6 pt-4 border-t border-outline-variant/15">
<label className="flex items-center justify-between cursor-pointer group">
<span className="font-body text-sm text-inverse-surface group-hover:text-white transition-colors">Include Attention Heatmap</span>
<div className="relative">
<input checked="" className="sr-only peer" type="checkbox"/>
<div className="w-10 h-5 bg-surface-container-highest rounded-full peer peer-checked:after:translate-x-full peer-checked:bg-primary-container after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-on-primary after:rounded-full after:h-4 after:w-4 after:transition-all border border-outline-variant/20"></div>
</div>
</label>
<label className="flex items-center justify-between cursor-pointer group">
<span className="font-body text-sm text-inverse-surface group-hover:text-white transition-colors">Generate PDF Report</span>
<div className="relative">
<input className="sr-only peer" type="checkbox"/>
<div className="w-10 h-5 bg-surface-container-highest rounded-full peer peer-checked:after:translate-x-full peer-checked:bg-primary-container after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-outline-variant peer-checked:after:bg-on-primary after:rounded-full after:h-4 after:w-4 after:transition-all border border-outline-variant/20"></div>
</div>
</label>
</div>
</div>
<!-- CTA Button inside Settings Panel to anchor it -->
<div className="mt-10">
<button className="w-full bg-gradient-to-br from-primary to-primary-container text-on-primary font-headline font-bold text-lg py-4 rounded-xl shadow-[0px_20px_40px_rgba(40,223,181,0.15)] hover:shadow-[0px_20px_40px_rgba(40,223,181,0.25)] transition-all flex items-center justify-center gap-2 transform hover:-translate-y-1">
<span className="material-symbols-outlined text-[20px]">analytics</span>
                            Analyze Toxicity
                        </button>
</div>
</div>
</aside>
</div>