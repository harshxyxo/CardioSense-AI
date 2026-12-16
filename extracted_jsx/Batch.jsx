<!-- Header -->
<div className="mb-12 flex justify-between items-end">
<div>
<h1 className="text-display-lg font-headline font-extrabold tracking-tight mb-2">Batch Screening</h1>
<p className="text-on-surface-variant font-body">Upload and process multiple compounds for hERG toxicity prediction.</p>
</div>
</div>
<!-- Top Section: Upload -->
<section className="mb-16">
<div className="glass-card rounded-xl p-8 flex flex-col items-center justify-center text-center border-2 border-dashed border-primary/30 hover:border-primary/60 transition-colors cursor-pointer group">
<div className="w-16 h-16 rounded-full bg-surface-container-highest flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-[0px_10px_20px_rgba(40,223,181,0.05)]">
<span className="material-symbols-outlined text-3xl text-primary">upload_file</span>
</div>
<h3 className="text-headline-sm font-headline font-bold text-on-surface mb-2">Drag &amp; Drop CSV File</h3>
<p className="text-on-surface-variant font-body text-sm mb-4 max-w-md">Or click to browse from your device.</p>
<p className="text-primary-fixed-dim font-label text-xs uppercase tracking-wider">Upload CSV with columns: Drug Name, SMILES. Max 5000 rows.</p>
</div>
</section>
<!-- Processing Section: Stepper -->
<section className="mb-16 relative">
<div className="absolute top-1/2 left-0 w-full h-0.5 bg-surface-container-high -z-10 -translate-y-1/2 rounded-full overflow-hidden">
<div className="h-full bg-primary w-[62%] transition-all duration-1000 ease-in-out"></div>
</div>
<div className="flex justify-between w-full max-w-3xl mx-auto">
<!-- Step 1: Completed -->
<div className="flex flex-col items-center">
<div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center mb-2 shadow-[0_0_15px_rgba(70,241,197,0.3)]">
<span className="material-symbols-outlined text-on-primary text-sm font-bold">check</span>
</div>
<span className="text-xs font-label text-primary font-semibold uppercase tracking-wider">Upload</span>
</div>
<!-- Step 2: Completed -->
<div className="flex flex-col items-center">
<div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center mb-2 shadow-[0_0_15px_rgba(70,241,197,0.3)]">
<span className="material-symbols-outlined text-on-primary text-sm font-bold">check</span>
</div>
<span className="text-xs font-label text-primary font-semibold uppercase tracking-wider">Parse</span>
</div>
<!-- Step 3: Active -->
<div className="flex flex-col items-center">
<div className="w-8 h-8 rounded-full bg-surface-container-highest border-2 border-primary flex items-center justify-center mb-2 shadow-[0_0_20px_rgba(70,241,197,0.2)]">
<span className="material-symbols-outlined text-primary text-sm animate-pulse">memory</span>
</div>
<span className="text-xs font-label text-primary font-semibold uppercase tracking-wider mb-1">Predict</span>
<span className="text-[10px] text-primary-fixed-dim font-mono">75%</span>
</div>
<!-- Step 4: Pending -->
<div className="flex flex-col items-center">
<div className="w-8 h-8 rounded-full bg-surface-container-highest border-2 border-outline-variant/30 flex items-center justify-center mb-2">
<span className="material-symbols-outlined text-outline text-sm">summarize</span>
</div>
<span className="text-xs font-label text-outline uppercase tracking-wider">Report</span>
</div>
</div>
</section>
<!-- Main Section: Data Table -->
<section className="glass-card rounded-xl overflow-hidden mb-8">
<div className="overflow-x-auto">
<table className="w-full text-left border-collapse">
<thead>
<tr className="bg-surface-container-high/50 border-b border-outline-variant/20 text-xs font-label uppercase tracking-wider text-on-surface-variant">
<th className="p-4 font-semibold">
<div className="flex items-center space-x-1 cursor-pointer hover:text-primary transition-colors">
<span>Drug Name</span>
<span className="material-symbols-outlined text-[14px]">arrow_drop_down</span>
</div>
</th>
<th className="p-4 font-semibold w-1/4">SMILES</th>
<th className="p-4 font-semibold text-center">Verdict</th>
<th className="p-4 font-semibold text-right">Confidence</th>
<th className="p-4 font-semibold text-right">hERG Risk</th>
<th className="p-4 font-semibold text-center">Action</th>
</tr>
</thead>
<tbody className="text-sm font-body divide-y divide-outline-variant/10">
<tr className="hover:bg-surface-container-highest/30 transition-colors group">
<td className="p-4 font-semibold text-on-surface">Amiodarone</td>
<td className="p-4 font-mono text-xs text-on-surface-variant truncate max-w-[150px]">CCCCN(CCCC)C(=O)C1=C...</td>
<td className="p-4 text-center">
<span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-error-container/20 text-error border border-error/20">
<span className="w-1.5 h-1.5 rounded-full bg-error mr-1.5"></span>
                                    Cardiotoxic
                                </span>
</td>
<td className="p-4 text-right font-mono">98.2%</td>
<td className="p-4 text-right text-error font-mono">High</td>
<td className="p-4 text-center">
<button className="text-outline hover:text-primary transition-colors">
<span className="material-symbols-outlined text-[20px]">visibility</span>
</button>
</td>
</tr>
<tr className="hover:bg-surface-container-highest/30 transition-colors group">
<td className="p-4 font-semibold text-on-surface">Ibuprofen</td>
<td className="p-4 font-mono text-xs text-on-surface-variant truncate max-w-[150px]">CC(C)CC1=CC=C(C=C1)C(...</td>
<td className="p-4 text-center">
<span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-primary-container/10 text-primary border border-primary/20">
<span className="w-1.5 h-1.5 rounded-full bg-primary mr-1.5"></span>
                                    Safe
                                </span>
</td>
<td className="p-4 text-right font-mono">99.1%</td>
<td className="p-4 text-right text-primary font-mono">Low</td>
<td className="p-4 text-center">
<button className="text-outline hover:text-primary transition-colors">
<span className="material-symbols-outlined text-[20px]">visibility</span>
</button>
</td>
</tr>
<tr className="hover:bg-surface-container-highest/30 transition-colors group">
<td className="p-4 font-semibold text-on-surface">Terfenadine</td>
<td className="p-4 font-mono text-xs text-on-surface-variant truncate max-w-[150px]">CC(C)(C)C1=CC=C(C=C1)C...</td>
<td className="p-4 text-center">
<span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-error-container/20 text-error border border-error/20">
<span className="w-1.5 h-1.5 rounded-full bg-error mr-1.5"></span>
                                    Cardiotoxic
                                </span>
</td>
<td className="p-4 text-right font-mono">96.5%</td>
<td className="p-4 text-right text-error font-mono">High</td>
<td className="p-4 text-center">
<button className="text-outline hover:text-primary transition-colors">
<span className="material-symbols-outlined text-[20px]">visibility</span>
</button>
</td>
</tr>
<tr className="hover:bg-surface-container-highest/30 transition-colors group">
<td className="p-4 font-semibold text-on-surface">Aspirin</td>
<td className="p-4 font-mono text-xs text-on-surface-variant truncate max-w-[150px]">CC(=O)OC1=CC=CC=C1C(=O...</td>
<td className="p-4 text-center">
<span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-primary-container/10 text-primary border border-primary/20">
<span className="w-1.5 h-1.5 rounded-full bg-primary mr-1.5"></span>
                                    Safe
                                </span>
</td>
<td className="p-4 text-right font-mono">99.8%</td>
<td className="p-4 text-right text-primary font-mono">Low</td>
<td className="p-4 text-center">
<button className="text-outline hover:text-primary transition-colors">
<span className="material-symbols-outlined text-[20px]">visibility</span>
</button>
</td>
</tr>
<tr className="hover:bg-surface-container-highest/30 transition-colors group opacity-60">
<td className="p-4 font-semibold text-on-surface italic">Compound X-99</td>
<td className="p-4 font-mono text-xs text-on-surface-variant truncate max-w-[150px]">C1=CC=C(C=C1)N2CCN(CC2...</td>
<td className="p-4 text-center">
<span className="material-symbols-outlined text-outline animate-spin text-sm">hourglass_empty</span>
</td>
<td className="p-4 text-right font-mono text-outline">-</td>
<td className="p-4 text-right font-mono text-outline">-</td>
<td className="p-4 text-center">
<button className="text-outline/50 cursor-not-allowed">
<span className="material-symbols-outlined text-[20px]">visibility</span>
</button>
</td>
</tr>
</tbody>
</table>
</div>
<!-- Pagination -->
<div className="p-4 border-t border-outline-variant/10 flex justify-between items-center bg-surface-container-low/50">
<span className="text-xs text-on-surface-variant">Showing 1-5 of 1,240 records</span>
<div className="flex space-x-1">
<button className="w-8 h-8 rounded flex items-center justify-center text-outline hover:bg-surface-container-highest transition-colors">
<span className="material-symbols-outlined text-sm">chevron_left</span>
</button>
<button className="w-8 h-8 rounded flex items-center justify-center bg-primary text-on-primary font-bold text-sm">1</button>
<button className="w-8 h-8 rounded flex items-center justify-center text-on-surface hover:bg-surface-container-highest transition-colors text-sm">2</button>
<button className="w-8 h-8 rounded flex items-center justify-center text-on-surface hover:bg-surface-container-highest transition-colors text-sm">3</button>
<span className="w-8 h-8 flex items-center justify-center text-outline text-sm">...</span>
<button className="w-8 h-8 rounded flex items-center justify-center text-on-surface hover:bg-surface-container-highest transition-colors text-sm">248</button>
<button className="w-8 h-8 rounded flex items-center justify-center text-outline hover:bg-surface-container-highest transition-colors">
<span className="material-symbols-outlined text-sm">chevron_right</span>
</button>
</div>
</div>
</section>