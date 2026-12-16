<!-- Top Stats Bar (Asymmetric Layering) -->
<section className="grid grid-cols-1 md:grid-cols-4 gap-4 w-full">
<div className="glass-panel p-6 rounded-xl flex flex-col justify-between relative overflow-hidden group">
<div className="absolute -right-4 -top-4 text-surface-container-highest opacity-50 group-hover:text-primary/10 transition-colors duration-500">
<span className="material-symbols-outlined text-8xl" style={{ fontVariationSettings: "'FILL' 1" }}>hub</span>
</div>
<span className="font-label text-xs uppercase tracking-widest text-on-surface-variant mb-4 z-10">Total Compounds</span>
<span className="font-headline text-4xl font-extrabold text-on-surface z-10">12,400</span>
</div>
<div className="glass-panel p-6 rounded-xl flex flex-col justify-between relative overflow-hidden group">
<div className="absolute top-0 left-0 w-1 h-full bg-error"></div>
<span className="font-label text-xs uppercase tracking-widest text-on-surface-variant mb-4 pl-2">Cardiotoxic Count</span>
<span className="font-headline text-4xl font-extrabold text-error pl-2">1,488</span>
</div>
<div className="glass-panel p-6 rounded-xl flex flex-col justify-between relative overflow-hidden group">
<div className="absolute top-0 left-0 w-1 h-full bg-primary"></div>
<span className="font-label text-xs uppercase tracking-widest text-on-surface-variant mb-4 pl-2">Safe Count</span>
<span className="font-headline text-4xl font-extrabold text-primary pl-2">10,912</span>
</div>
<div className="glass-panel p-6 rounded-xl flex flex-col justify-between">
<span className="font-label text-xs uppercase tracking-widest text-on-surface-variant mb-4">Data Sources</span>
<div className="flex flex-wrap gap-2">
<span className="text-xs font-medium bg-surface-container-highest text-on-surface px-2 py-1 rounded">ChEMBL</span>
<span className="text-xs font-medium bg-surface-container-highest text-on-surface px-2 py-1 rounded">ToxCast</span>
<span className="text-xs font-medium bg-surface-container-highest text-on-surface px-2 py-1 rounded">CardioTox DB</span>
</div>
</div>
</section>
<!-- Main Layout Grid -->
<div className="grid grid-cols-1 xl:grid-cols-4 gap-8 flex-1">
<!-- Filter Sidebar -->
<aside className="xl:col-span-1 flex flex-col gap-6">
<div className="glass-panel rounded-xl p-6 h-full border-t-[3px] border-t-primary/50">
<h3 className="font-headline text-lg font-bold text-on-surface mb-6 flex items-center gap-2">
<span className="material-symbols-outlined text-primary text-xl">tune</span>
                            Analysis Parameters
                        </h3>
<!-- Toxicity Class Filter -->
<div className="mb-8">
<h4 className="font-label text-xs uppercase tracking-widest text-on-surface-variant mb-3">Toxicity Class</h4>
<div className="flex gap-2 bg-surface-container-lowest p-1 rounded-lg ghost-border">
<button className="flex-1 py-1.5 px-3 rounded text-sm font-medium bg-surface-container-high text-on-surface shadow-sm">All</button>
<button className="flex-1 py-1.5 px-3 rounded text-sm font-medium text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/50 transition-colors">Safe</button>
<button className="flex-1 py-1.5 px-3 rounded text-sm font-medium text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/50 transition-colors">Toxic</button>
</div>
</div>
<!-- Source Filter -->
<div className="mb-8">
<h4 className="font-label text-xs uppercase tracking-widest text-on-surface-variant mb-3">Data Sources</h4>
<div className="flex flex-col gap-3">
<label className="flex items-center gap-3 cursor-pointer group">
<div className="relative flex items-center justify-center w-5 h-5 rounded bg-surface-container-highest border border-outline-variant group-hover:border-primary transition-colors">
<input checked="" className="opacity-0 absolute inset-0 cursor-pointer" type="checkbox"/>
<span className="material-symbols-outlined text-sm text-primary absolute pointer-events-none" style={{ fontVariationSettings: "'FILL' 1" }}>check</span>
</div>
<span className="text-sm text-on-surface">ChEMBL</span>
</label>
<label className="flex items-center gap-3 cursor-pointer group">
<div className="relative flex items-center justify-center w-5 h-5 rounded bg-surface-container-highest border border-outline-variant group-hover:border-primary transition-colors">
<input checked="" className="opacity-0 absolute inset-0 cursor-pointer" type="checkbox"/>
<span className="material-symbols-outlined text-sm text-primary absolute pointer-events-none" style={{ fontVariationSettings: "'FILL' 1" }}>check</span>
</div>
<span className="text-sm text-on-surface">ToxCast</span>
</label>
<label className="flex items-center gap-3 cursor-pointer group">
<div className="relative flex items-center justify-center w-5 h-5 rounded bg-surface-container-highest border border-outline-variant group-hover:border-primary transition-colors">
<input className="opacity-0 absolute inset-0 cursor-pointer" type="checkbox"/>
<!-- Unchecked state, no icon -->
</div>
<span className="text-sm text-on-surface-variant">CardioTox DB</span>
</label>
</div>
</div>
<!-- MW Range Slider -->
<div className="mb-8">
<div className="flex justify-between items-center mb-3">
<h4 className="font-label text-xs uppercase tracking-widest text-on-surface-variant">Molecular Wt.</h4>
<span className="text-xs text-primary font-mono">100 - 1000 Da</span>
</div>
<div className="relative h-6 pt-2">
<input className="absolute w-full z-20" max="1500" min="0" type="range" value="500"/>
<!-- Simulated double slider visual -->
<div className="absolute h-1 bg-surface-container-highest w-full rounded top-3 z-0"></div>
<div className="absolute h-1 bg-primary/50 w-[60%] left-[10%] rounded top-3 z-10"></div>
</div>
</div>
<!-- LogP Range Slider -->
<div className="mb-8">
<div className="flex justify-between items-center mb-3">
<h4 className="font-label text-xs uppercase tracking-widest text-on-surface-variant">LogP</h4>
<span className="text-xs text-primary font-mono">-2 to 8</span>
</div>
<div className="relative h-6 pt-2">
<input className="absolute w-full z-20" max="10" min="-5" type="range" value="3"/>
<div className="absolute h-1 bg-surface-container-highest w-full rounded top-3 z-0"></div>
<div className="absolute h-1 bg-primary/50 w-[40%] left-[30%] rounded top-3 z-10"></div>
</div>
</div>
<button className="w-full mt-auto bg-surface-container-highest hover:bg-surface-bright text-primary border border-outline-variant hover:border-primary/50 py-2 rounded-lg font-label text-sm font-medium transition-all">
                            Apply Filters
                        </button>
</div>
</aside>
<!-- Data Table & Expand View -->
<div className="xl:col-span-3 flex flex-col gap-6">
<div className="glass-panel rounded-xl overflow-hidden flex flex-col h-[600px]">
<div className="px-6 py-4 border-b ghost-border flex justify-between items-center bg-surface-container-low/50">
<h3 className="font-headline text-lg font-bold text-on-surface">Drug Compound Databank</h3>
<div className="flex gap-2">
<button className="p-2 text-on-surface-variant hover:text-primary transition-colors bg-surface-container-highest rounded-md">
<span className="material-symbols-outlined text-sm">download</span>
</button>
<div className="relative">
<span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-sm">search</span>
<input className="bg-surface-container-lowest border-none pl-9 pr-4 py-1.5 rounded-md text-sm text-on-surface placeholder:text-on-surface-variant/50 focus:ring-1 focus:ring-primary w-64" placeholder="Search SMILES or ID..." type="text"/>
</div>
</div>
</div>
<div className="overflow-auto flex-1">
<table className="w-full text-left text-sm whitespace-nowrap">
<thead className="bg-surface-container-highest/50 sticky top-0 z-10 backdrop-blur-md">
<tr>
<th className="px-6 py-3 font-label text-xs uppercase tracking-widest text-on-surface-variant font-medium">Compound ID</th>
<th className="px-6 py-3 font-label text-xs uppercase tracking-widest text-on-surface-variant font-medium">SMILES</th>
<th className="px-6 py-3 font-label text-xs uppercase tracking-widest text-on-surface-variant font-medium text-right">Mol Wt (Da)</th>
<th className="px-6 py-3 font-label text-xs uppercase tracking-widest text-on-surface-variant font-medium text-right">LogP</th>
<th className="px-6 py-3 font-label text-xs uppercase tracking-widest text-on-surface-variant font-medium text-right">hERG IC50</th>
<th className="px-6 py-3 font-label text-xs uppercase tracking-widest text-on-surface-variant font-medium text-center">Toxicity Label</th>
</tr>
</thead>
<tbody className="divide-y divide-outline-variant/20">
<tr className="hover:bg-surface-container-highest/30 transition-colors cursor-pointer">
<td className="px-6 py-4 font-mono text-xs text-secondary">CHEMBL25</td>
<td className="px-6 py-4 font-mono text-xs text-on-surface truncate max-w-[150px]">CC1=C(C=C(C=C1)NC(=O)C2=CC=C(C=C2)CN3CCN(CC3)C)NC4=NC=CC(=N4)C5=CN=CC=C5</td>
<td className="px-6 py-4 text-right text-on-surface-variant font-mono text-xs">493.6</td>
<td className="px-6 py-4 text-right text-on-surface-variant font-mono text-xs">4.2</td>
<td className="px-6 py-4 text-right text-on-surface-variant font-mono text-xs">12.5 µM</td>
<td className="px-6 py-4 text-center">
<span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-primary/10 text-primary border border-primary/20">Safe</span>
</td>
</tr>
<!-- EXPANDED ROW -->
<tr className="bg-surface-container-high/40 border-l-2 border-l-error">
<td className="px-6 py-4 font-mono text-xs text-secondary font-bold">CHEMBL1201</td>
<td className="px-6 py-4 font-mono text-xs text-on-surface truncate max-w-[150px]">CN(C)CCC1=CNC2=C1C=C(C=C2)CS(=O)(=O)N</td>
<td className="px-6 py-4 text-right text-on-surface font-mono text-xs font-bold">295.4</td>
<td className="px-6 py-4 text-right text-on-surface font-mono text-xs font-bold">1.8</td>
<td className="px-6 py-4 text-right text-error font-mono text-xs font-bold">0.8 µM</td>
<td className="px-6 py-4 text-center">
<span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-error/10 text-error border border-error/20">Toxic</span>
</td>
</tr>
<tr className="bg-surface-container-lowest/50 border-b border-outline-variant/30">
<td className="p-0" colspan="6">
<div className="px-8 py-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
<!-- Molecular Structure Preview -->
<div className="lg:col-span-1 flex flex-col items-center justify-center p-4 bg-surface-container-lowest rounded-lg ghost-border relative">
<div className="absolute top-2 left-2 text-xs text-on-surface-variant font-label uppercase tracking-wider">2D Structure</div>
<!-- Hexagonal Placeholder mimicking molecular rings -->
<div className="w-40 h-40 relative flex items-center justify-center mt-4">
<svg className="w-full h-full text-outline-variant/40" fill="none" stroke="currentColor" stroke-width="2" viewbox="0 0 100 100">
<polygon points="50 5, 90 25, 90 75, 50 95, 10 75, 10 25"></polygon>
<polygon points="50 35, 70 45, 70 65, 50 75, 30 65, 30 45"></polygon>
<line x1="50" x2="50" y1="5" y2="35"></line>
<line x1="90" x2="70" y1="75" y2="65"></line>
<line x1="10" x2="30" y1="75" y2="65"></line>
</svg>
<div className="absolute inset-0 bg-gradient-to-tr from-error/5 to-transparent rounded-full mix-blend-screen"></div>
</div>
</div>
<!-- Descriptors -->
<div className="lg:col-span-2">
<h5 className="font-headline text-sm font-semibold text-on-surface mb-4 border-b ghost-border pb-2">Full Descriptors</h5>
<div className="grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-4">
<div>
<div className="text-[10px] text-on-surface-variant uppercase tracking-widest font-label mb-1">Polar Surface Area</div>
<div className="text-sm font-mono text-on-surface">84.2 Å²</div>
</div>
<div>
<div className="text-[10px] text-on-surface-variant uppercase tracking-widest font-label mb-1">H-Bond Donors</div>
<div className="text-sm font-mono text-on-surface">2</div>
</div>
<div>
<div className="text-[10px] text-on-surface-variant uppercase tracking-widest font-label mb-1">H-Bond Acceptors</div>
<div className="text-sm font-mono text-on-surface">5</div>
</div>
<div>
<div className="text-[10px] text-on-surface-variant uppercase tracking-widest font-label mb-1">Rotatable Bonds</div>
<div className="text-sm font-mono text-on-surface">4</div>
</div>
<div>
<div className="text-[10px] text-on-surface-variant uppercase tracking-widest font-label mb-1">Aromatic Rings</div>
<div className="text-sm font-mono text-on-surface">2</div>
</div>
<div>
<div className="text-[10px] text-on-surface-variant uppercase tracking-widest font-label mb-1">Alerts</div>
<div className="text-sm font-mono text-error flex items-center gap-1">
<span className="material-symbols-outlined text-[14px]">warning</span>
                                                                Basic Amine
                                                            </div>
</div>
</div>
<div className="mt-6 flex gap-3">
<button className="bg-surface-container-highest hover:bg-surface-bright text-primary px-4 py-1.5 rounded text-xs font-medium border border-primary/30 transition-colors">Run Deep Analysis</button>
<button className="text-on-surface-variant hover:text-on-surface px-4 py-1.5 rounded text-xs font-medium transition-colors underline">View External DB</button>
</div>
</div>
</div>
</td>
</tr>
<!-- END EXPANDED ROW -->
<tr className="hover:bg-surface-container-highest/30 transition-colors cursor-pointer">
<td className="px-6 py-4 font-mono text-xs text-secondary">CHEMBL432</td>
<td className="px-6 py-4 font-mono text-xs text-on-surface truncate max-w-[150px]">CC1=CC2=C(C=C1)N=C(C3=CC=CC=C32)N4CCN(CC4)C(=O)C5=CC=CO5</td>
<td className="px-6 py-4 text-right text-on-surface-variant font-mono text-xs">387.4</td>
<td className="px-6 py-4 text-right text-on-surface-variant font-mono text-xs">3.1</td>
<td className="px-6 py-4 text-right text-on-surface-variant font-mono text-xs">45.0 µM</td>
<td className="px-6 py-4 text-center">
<span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-primary/10 text-primary border border-primary/20">Safe</span>
</td>
</tr>
<tr className="hover:bg-surface-container-highest/30 transition-colors cursor-pointer">
<td className="px-6 py-4 font-mono text-xs text-secondary">CHEMBL984</td>
<td className="px-6 py-4 font-mono text-xs text-on-surface truncate max-w-[150px]">O=C(O)C1=CC=CC=C1NC2=C(C)C=CC=C2C</td>
<td className="px-6 py-4 text-right text-on-surface-variant font-mono text-xs">241.3</td>
<td className="px-6 py-4 text-right text-on-surface-variant font-mono text-xs">3.5</td>
<td className="px-6 py-4 text-right text-on-surface-variant font-mono text-xs">88.2 µM</td>
<td className="px-6 py-4 text-center">
<span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-primary/10 text-primary border border-primary/20">Safe</span>
</td>
</tr>
</tbody>
</table>
</div>
</div>
</div>
</div>
<!-- Bottom Charts Panel -->
<div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-4">
<div className="glass-panel p-6 rounded-xl relative overflow-hidden">
<h3 className="font-headline text-lg font-bold text-on-surface mb-2">Molecular Weight Distribution</h3>
<p className="text-xs text-on-surface-variant mb-6">Frequency across filtered dataset</p>
<!-- CSS Histogram Placeholder -->
<div className="h-48 flex items-end gap-1 px-4 border-b border-l ghost-border pb-1 pt-4 relative">
<div className="w-full bg-primary/40 hover:bg-primary transition-colors rounded-t-sm" style="height: 10%;"></div>
<div className="w-full bg-primary/40 hover:bg-primary transition-colors rounded-t-sm" style="height: 25%;"></div>
<div className="w-full bg-primary/60 hover:bg-primary transition-colors rounded-t-sm" style="height: 45%;"></div>
<div className="w-full bg-primary/80 hover:bg-primary transition-colors rounded-t-sm" style="height: 70%;"></div>
<div className="w-full bg-primary hover:bg-primary transition-colors rounded-t-sm" style="height: 95%;"></div>
<div className="w-full bg-primary/80 hover:bg-primary transition-colors rounded-t-sm" style="height: 85%;"></div>
<div className="w-full bg-primary/60 hover:bg-primary transition-colors rounded-t-sm" style="height: 60%;"></div>
<div className="w-full bg-primary/40 hover:bg-primary transition-colors rounded-t-sm" style="height: 35%;"></div>
<div className="w-full bg-primary/20 hover:bg-primary transition-colors rounded-t-sm" style="height: 15%;"></div>
<div className="w-full bg-primary/10 hover:bg-primary transition-colors rounded-t-sm" style="height: 5%;"></div>
<!-- Axis Labels -->
<div className="absolute -bottom-6 left-0 text-[10px] text-on-surface-variant font-mono">100</div>
<div className="absolute -bottom-6 right-0 text-[10px] text-on-surface-variant font-mono">1000</div>
</div>
</div>
<div className="glass-panel p-6 rounded-xl relative overflow-hidden">
<h3 className="font-headline text-lg font-bold text-on-surface mb-2">Scaffold Frequency</h3>
<p className="text-xs text-on-surface-variant mb-6">Top structural alerts in dataset</p>
<!-- CSS Horizontal Bar Chart Placeholder -->
<div className="flex flex-col gap-3 h-48 justify-center">
<div className="flex items-center gap-3">
<span className="w-24 text-right text-xs font-mono text-on-surface-variant truncate">Piperazine</span>
<div className="flex-1 h-3 bg-surface-container-highest rounded-full overflow-hidden">
<div className="h-full bg-gradient-to-r from-primary to-primary-container" style="width: 85%;"></div>
</div>
<span className="w-8 text-xs font-mono text-on-surface">85%</span>
</div>
<div className="flex items-center gap-3">
<span className="w-24 text-right text-xs font-mono text-on-surface-variant truncate">Benzimidazole</span>
<div className="flex-1 h-3 bg-surface-container-highest rounded-full overflow-hidden">
<div className="h-full bg-gradient-to-r from-primary/80 to-primary-container/80" style="width: 62%;"></div>
</div>
<span className="w-8 text-xs font-mono text-on-surface">62%</span>
</div>
<div className="flex items-center gap-3">
<span className="w-24 text-right text-xs font-mono text-error/80 truncate">Basic Amine</span>
<div className="flex-1 h-3 bg-surface-container-highest rounded-full overflow-hidden">
<div className="h-full bg-gradient-to-r from-error to-error-container" style="width: 45%;"></div>
</div>
<span className="w-8 text-xs font-mono text-error">45%</span>
</div>
<div className="flex items-center gap-3">
<span className="w-24 text-right text-xs font-mono text-on-surface-variant truncate">Indole</span>
<div className="flex-1 h-3 bg-surface-container-highest rounded-full overflow-hidden">
<div className="h-full bg-gradient-to-r from-primary/40 to-primary-container/40" style="width: 28%;"></div>
</div>
<span className="w-8 text-xs font-mono text-on-surface">28%</span>
</div>
</div>
</div>
</div>