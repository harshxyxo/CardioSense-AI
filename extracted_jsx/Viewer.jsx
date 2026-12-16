<!-- Micro-grid overlay -->
<div className="absolute inset-0 bg-micro-grid opacity-30 mix-blend-overlay"></div>
<!-- Radial gradient vignette -->
<div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-surface-container-lowest/80 to-surface-container-lowest"></div>
<!-- The 3D Molecular Model (Simulated Visual) -->
<div className="relative z-10 w-[600px] h-[600px] flex items-center justify-center">
<!-- Central structure representing the molecule -->
<div className="absolute w-64 h-64 border border-outline-variant/30 rounded-full flex items-center justify-center animate-[spin_60s_linear_infinite]">
<div className="w-32 h-32 border border-primary/20 rounded-full animate-[spin_40s_linear_infinite_reverse]"></div>
</div>
<!-- Simulated Atoms -->
<div className="absolute top-1/4 left-1/4 w-8 h-8 rounded-full bg-slate-400 shadow-[0_0_15px_rgba(148,163,184,0.5)] z-20 flex items-center justify-center text-[10px] font-bold text-surface-dim">C</div>
<div className="absolute top-1/2 left-1/3 w-10 h-10 rounded-full bg-slate-400 shadow-[0_0_20px_rgba(148,163,184,0.6)] z-20 flex items-center justify-center text-xs font-bold text-surface-dim">C</div>
<div className="absolute bottom-1/3 right-1/4 w-6 h-6 rounded-full bg-red-500 shadow-[0_0_25px_rgba(239,68,68,0.8)] z-20 flex items-center justify-center text-[10px] font-bold text-white">O</div>
<div className="absolute top-1/3 right-1/3 w-8 h-8 rounded-full bg-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.6)] z-20 flex items-center justify-center text-[10px] font-bold text-white">N</div>
<!-- Highlighted Toxic Node -->
<div className="absolute bottom-1/4 left-1/2 w-12 h-12 rounded-full bg-primary-container shadow-[0_0_40px_rgba(0,212,170,0.9)] z-30 flex items-center justify-center text-sm font-bold text-on-primary border-2 border-primary">
<span className="absolute -top-6 text-xs text-primary font-mono bg-surface-container-highest px-2 py-1 rounded border border-outline-variant/30">Toxic Hotspot</span>
                    C
                </div>
<!-- Connecting lines (Simulated) -->
<svg className="absolute inset-0 w-full h-full z-10" style="pointer-events: none;">
<line stroke="#3b4a44" stroke-width="2" x1="25%" x2="33%" y1="25%" y2="50%"></line>
<line className="opacity-70" stroke="#00d4aa" stroke-dasharray="4" stroke-width="3" x1="33%" x2="50%" y1="50%" y2="75%"></line>
<line stroke="#3b4a44" stroke-width="2" x1="33%" x2="66%" y1="50%" y2="33%"></line>
<line stroke="#3b4a44" stroke-width="2" x1="66%" x2="75%" y1="33%" y2="66%"></line>
</svg>
</div>
<!-- Left Panel: Molecular Properties -->
<div className="absolute left-8 top-1/2 -translate-y-1/2 w-80 glass-panel rounded-xl p-6 z-40 primary-glow">
<h3 className="font-headline text-lg text-primary tracking-tight mb-6 flex items-center gap-2">
<span className="material-symbols-outlined text-sm">science</span> Molecular Properties
                </h3>
<div className="space-y-4">
<div className="group border-b border-outline-variant/20 pb-3">
<p className="text-xs text-slate-400 font-medium mb-1 uppercase tracking-wider">Formula</p>
<p className="font-headline text-xl text-white group-hover:text-primary transition-colors">C₁₂H₁₆N₂O₃</p>
</div>
<div className="group border-b border-outline-variant/20 pb-3">
<p className="text-xs text-slate-400 font-medium mb-1 uppercase tracking-wider">Molecular Weight</p>
<p className="font-headline text-xl text-white group-hover:text-primary transition-colors">236.27 <span className="text-sm text-slate-500 font-body">g/mol</span></p>
</div>
<div className="group border-b border-outline-variant/20 pb-3">
<p className="text-xs text-slate-400 font-medium mb-1 uppercase tracking-wider">LogP</p>
<div className="flex items-end gap-3">
<p className="font-headline text-xl text-white group-hover:text-primary transition-colors">2.45</p>
<div className="h-2 w-24 bg-surface-container-lowest rounded-full mb-1.5 overflow-hidden border border-outline-variant/30">
<div className="h-full bg-primary w-[60%]"></div>
</div>
</div>
</div>
<div className="grid grid-cols-2 gap-4 pt-2">
<div className="bg-surface-container-highest/50 p-3 rounded-lg border border-outline-variant/10">
<p className="text-[10px] text-slate-400 uppercase tracking-wider mb-1">H-Bond Donors</p>
<p className="font-headline text-2xl text-white">2</p>
</div>
<div className="bg-surface-container-highest/50 p-3 rounded-lg border border-outline-variant/10">
<p className="text-[10px] text-slate-400 uppercase tracking-wider mb-1">H-Bond Acceptors</p>
<p className="font-headline text-2xl text-white">4</p>
</div>
</div>
</div>
</div>
<!-- Right Panel: Visualization Controls -->
<div className="absolute right-8 top-1/2 -translate-y-1/2 w-72 glass-panel rounded-xl p-6 z-40 primary-glow">
<h3 className="font-headline text-lg text-primary tracking-tight mb-6 flex items-center gap-2">
<span className="material-symbols-outlined text-sm">settings_suggest</span> Visualization
                </h3>
<div className="space-y-6">
<!-- View Controls -->
<div>
<p className="text-xs text-slate-400 font-medium mb-3 uppercase tracking-wider">Camera Control</p>
<div className="flex gap-2">
<button className="flex-1 bg-surface-container-highest hover:bg-surface-bright border border-outline-variant/30 py-2 rounded-lg text-sm text-white transition-colors flex items-center justify-center gap-2">
<span className="material-symbols-outlined text-sm">360</span> Rotate
                            </button>
<button className="w-12 bg-surface-container-highest hover:bg-surface-bright border border-outline-variant/30 py-2 rounded-lg text-sm text-white transition-colors flex items-center justify-center">
<span className="material-symbols-outlined text-sm">zoom_in</span>
</button>
<button className="w-12 bg-surface-container-highest hover:bg-surface-bright border border-outline-variant/30 py-2 rounded-lg text-sm text-white transition-colors flex items-center justify-center">
<span className="material-symbols-outlined text-sm">zoom_out</span>
</button>
</div>
</div>
<!-- Style Toggle -->
<div>
<p className="text-xs text-slate-400 font-medium mb-3 uppercase tracking-wider">Render Style</p>
<div className="flex flex-col gap-2">
<label className="flex items-center gap-3 cursor-pointer p-2 rounded hover:bg-surface-container-highest/50 transition-colors">
<div className="w-4 h-4 rounded-full border border-primary flex items-center justify-center">
<div className="w-2 h-2 bg-primary rounded-full"></div>
</div>
<span className="text-sm text-white font-medium">Ball-and-Stick</span>
</label>
<label className="flex items-center gap-3 cursor-pointer p-2 rounded hover:bg-surface-container-highest/50 transition-colors">
<div className="w-4 h-4 rounded-full border border-outline-variant flex items-center justify-center"></div>
<span className="text-sm text-slate-400">Space-fill</span>
</label>
<label className="flex items-center gap-3 cursor-pointer p-2 rounded hover:bg-surface-container-highest/50 transition-colors">
<div className="w-4 h-4 rounded-full border border-outline-variant flex items-center justify-center"></div>
<span className="text-sm text-slate-400">Wireframe</span>
</label>
</div>
</div>
<!-- Color Mode -->
<div>
<p className="text-xs text-slate-400 font-medium mb-3 uppercase tracking-wider">Color Mapping</p>
<div className="bg-surface-container-lowest p-1 rounded-lg flex border border-outline-variant/20">
<button className="flex-1 py-1.5 text-xs font-medium text-slate-400 rounded-md hover:text-white transition-colors">Element</button>
<button className="flex-1 py-1.5 text-xs font-medium bg-surface-container-highest text-primary shadow-sm rounded-md border border-outline-variant/30">Attention</button>
<button className="flex-1 py-1.5 text-xs font-medium text-slate-400 rounded-md hover:text-white transition-colors">Charge</button>
</div>
</div>
</div>
</div>
<!-- Bottom Toxicity Legend -->
<div className="absolute bottom-8 left-1/2 -translate-x-1/2 glass-panel px-8 py-4 rounded-full z-40 flex items-center gap-6 border border-outline-variant/20 shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
<span className="text-xs text-slate-400 font-medium uppercase tracking-wider">Toxicity Attention</span>
<div className="flex items-center gap-3">
<span className="text-xs text-slate-500">Safe</span>
<div className="w-64 h-2 rounded-full bg-gradient-to-r from-slate-600 via-primary-container to-red-500 border border-outline-variant/30 relative">
<!-- Marker -->
<div className="absolute top-1/2 -translate-y-1/2 right-[20%] w-3 h-3 bg-white rounded-full shadow-[0_0_10px_rgba(255,255,255,0.8)] border border-surface-dim"></div>
</div>
<span className="text-xs text-red-400 font-bold">Toxic</span>
</div>
</div>