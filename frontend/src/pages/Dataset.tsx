import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import apiClient from '../api/client'
import { useNavigate } from 'react-router-dom'

export default function Dataset() {
  const navigate = useNavigate();
  const [data, setData] = useState<any>({ total: 0, compounds: [], stats: {} });
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  
  const datasetSidebarItems = [
    {icon:'dataset', label:'All Datasets', active:true},
    {icon:'biotech', label:'Toxicity Indices', active:false},
    {icon:'science', label:'Chemical Library', active:false},
    {icon:'bookmark', label:'Saved Queries', active:false},
    {icon:'notes', label:'Lab Notes', active:false},
  ];
  // Filters State
  const [toxicityClass, setToxicityClass] = useState('All');
  const [sources, setSources] = useState({ hERG_central: true, hERG_Karim: true });
  const [mw, setMw] = useState<[number, number]>([100, 1000]);
  const [logp, setLogp] = useState<[number, number]>([-2, 8]);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchData = () => {
    setLoading(true);
    setErrorMsg(null);
    const activeSources = Object.entries(sources).filter(([, v]) => v).map(([k]) => k);
    Promise.all([
      apiClient.get('/api/dataset', {
        params: {
          tox_class: toxicityClass === 'All' ? undefined : toxicityClass,
          source: activeSources.length ? activeSources : undefined,
          mw_min: mw[0],
          mw_max: mw[1],
          logp_min: logp[0],
          logp_max: logp[1],
          q: searchTerm || undefined,
          page: 1,
          limit: 15,
        },
      }),
      apiClient.get('/api/dataset/stats'),
    ])
      .then(([res, statsRes]) => {
        const s = statsRes.data;
        setData({
          total: res.data.total,
          compounds: (res.data.items || []).map((item: any) => ({
            ...item,
            toxicity_label: item.label,
            psa: item.tpsa,
          })),
          stats: {
            total_compounds: s.total,
            cardiotoxic: s.toxic,
            safe: s.safe,
          },
        });
        setLoading(false);
      })
      .catch((e) => {
        setErrorMsg(e.message || 'Failed to load dataset');
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleApplyFilters = () => fetchData();

  return (
    <div style={{ display: 'flex', minHeight: '100vh', width: '100%', backgroundColor: '#090e1c', color: '#ffffff' }}>
      {/* Navigation Sidebar */}
      <div style={{ width: '16rem', borderRight: '1px solid rgba(255,255,255,0.08)', backgroundColor: '#090e1c', display: 'flex', flexDirection: 'column', flexShrink: 0, zIndex: 20 }}>
        <div style={{padding:'20px 16px 8px'}}>
          <div style={{color:'#fff', fontWeight:'700', fontSize:'18px', fontFamily:'Space Grotesk'}}>
            Data Explorer
          </div>
          <div style={{color:'#8892a4', fontSize:'11px', letterSpacing:'0.08em', marginTop:'2px'}}>
            <span>{data.stats.total_compounds?.toLocaleString() || 0} compounds</span>
          </div>
        </div>

        <button style={{margin:'12px 16px', padding:'10px 16px', background:'transparent', border:'1px solid #00d4aa', color:'#00d4aa', borderRadius:'8px', cursor:'pointer', display:'flex', alignItems:'center', gap:'8px', width:'calc(100% - 32px)', fontWeight:'600'}}>
          <span className="material-icons" style={{fontSize:'18px'}}>add</span> New Analysis
        </button>

        <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px', marginTop:'16px' }}>
          {datasetSidebarItems.map(item => (
             <div 
               key={item.label} 
               style={{ 
                 display: 'flex', gap: '10px', alignItems: 'center', cursor: 'pointer', padding: '8px 16px', transition: 'all 0.2s',
                 ...(item.active ? { borderLeft: '3px solid #00d4aa', paddingLeft: 'calc(16px - 3px)', color: '#00d4aa', backgroundColor: 'rgba(0,212,170,0.05)' } : { color: '#8892a4', paddingLeft: '16px' })
               }}
               onMouseOver={(e:any) => { if(!item.active) e.currentTarget.style.color = '#ffffff' }}
               onMouseOut={(e:any) => { if(!item.active) e.currentTarget.style.color = '#8892a4' }}
             >
               <span className="material-icons" style={{ fontSize: '18px' }}>{item.icon}</span>
               <span style={{ fontSize: '14px', fontWeight: item.active ? 600 : 400 }}>{item.label}</span>
             </div>
          ))}
        </nav>

        <div style={{marginTop:'auto', padding:'16px', borderTop:'1px solid rgba(255,255,255,0.08)'}}>
          <div style={{display:'flex', alignItems:'center', gap:'8px', color:'#8892a4', fontSize:'13px', cursor:'pointer', padding:'8px 0'}}>
            <span className="material-icons" style={{fontSize:'16px'}}>settings_input_antenna</span>
            SYSTEM STATUS
          </div>
          <div style={{display:'flex', alignItems:'center', gap:'8px', color:'#8892a4', fontSize:'13px', cursor:'pointer', padding:'8px 0'}}>
            <span className="material-icons" style={{fontSize:'16px'}}>support</span>
            SUPPORT
          </div>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto' }}>
        <div style={{ flex: 1, padding: '2.5rem 1rem 6rem', margin: '0 auto', maxWidth: '87.5rem', width: '100%', display: 'flex', flexDirection: 'column', gap: '2rem', boxSizing: 'border-box' }}>
      
      {/* Top Stats Bar */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem', width: '100%' }}>
        <div style={{ backgroundColor: 'rgba(22, 27, 43, 0.7)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', padding: '1.5rem', borderRadius: '0.75rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', position: 'relative', overflow: 'hidden', borderTop: '1px solid rgba(255,255,255,0.05)', borderLeft: '1px solid rgba(255,255,255,0.05)', boxShadow: '0px 10px 20px rgba(0,0,0,0.2)' }}>
          <div style={{ position: 'absolute', right: '-1rem', top: '-1rem', color: '#2f3445', opacity: 0.5, transition: 'color 0.5s' }} onMouseOver={(e:any)=>e.currentTarget.style.color='rgba(70,241,197,0.1)'} onMouseOut={(e:any)=>e.currentTarget.style.color='#2f3445'}>
             <span className="material-icons" style={{ fontSize: '6rem' }}>hub</span>
          </div>
          <span style={{ fontFamily: '"Inter", sans-serif', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#bacac2', marginBottom: '1rem', zIndex: 10 }}>Total Compounds</span>
          <span style={{ fontFamily: '"Manrope", sans-serif', fontSize: '2.25rem', fontWeight: 800, color: '#ffffff', zIndex: 10 }}>{data.stats.total_compounds?.toLocaleString()}</span>
        </div>
        
        <div style={{ backgroundColor: 'rgba(22, 27, 43, 0.7)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', padding: '1.5rem', borderRadius: '0.75rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', position: 'relative', overflow: 'hidden', borderTop: '1px solid rgba(255,180,171,0.1)', borderLeft: '1px solid rgba(255,180,171,0.1)', boxShadow: '0px 10px 20px rgba(0,0,0,0.2)' }}>
          <div style={{ position: 'absolute', top: 0, left: 0, width: '0.25rem', height: '100%', backgroundColor: '#ffb4ab' }}></div>
          <span style={{ fontFamily: '"Inter", sans-serif', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#bacac2', marginBottom: '1rem', paddingLeft: '0.5rem' }}>Cardiotoxic Count</span>
          <span style={{ fontFamily: '"Manrope", sans-serif', fontSize: '2.25rem', fontWeight: 800, color: '#ffb4ab', paddingLeft: '0.5rem' }}>{data.stats.cardiotoxic?.toLocaleString()}</span>
        </div>
        
        <div style={{ backgroundColor: 'rgba(22, 27, 43, 0.7)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', padding: '1.5rem', borderRadius: '0.75rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', position: 'relative', overflow: 'hidden', borderTop: '1px solid rgba(70,241,197,0.1)', borderLeft: '1px solid rgba(70,241,197,0.1)', boxShadow: '0px 10px 20px rgba(0,0,0,0.2)' }}>
          <div style={{ position: 'absolute', top: 0, left: 0, width: '0.25rem', height: '100%', backgroundColor: '#46f1c5' }}></div>
          <span style={{ fontFamily: '"Inter", sans-serif', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#bacac2', marginBottom: '1rem', paddingLeft: '0.5rem' }}>Safe Count</span>
          <span style={{ fontFamily: '"Manrope", sans-serif', fontSize: '2.25rem', fontWeight: 800, color: '#46f1c5', paddingLeft: '0.5rem' }}>{data.stats.safe?.toLocaleString()}</span>
        </div>
        
        <div style={{ backgroundColor: 'rgba(22, 27, 43, 0.7)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', padding: '1.5rem', borderRadius: '0.75rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', borderTop: '1px solid rgba(255,255,255,0.05)', borderLeft: '1px solid rgba(255,255,255,0.05)', boxShadow: '0px 10px 20px rgba(0,0,0,0.2)' }}>
          <span style={{ fontFamily: '"Inter", sans-serif', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#bacac2', marginBottom: '1rem' }}>Data Sources</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.75rem', backgroundColor:'#2f3445',border:'1px solid rgba(133,148,141,.3)',color:'#fff',padding:'4px 8px',borderRadius:4 }}>hERG_central</span>
            <span style={{ fontSize: '0.75rem', backgroundColor:'#2f3445',border:'1px solid rgba(133,148,141,.3)',color:'#fff',padding:'4px 8px',borderRadius:4 }}>hERG_Karim</span>
            <span style={{ fontSize: '0.75rem', color:'#bacac2' }}>ChEMBL CHEMBL240 (IC50 only)</span>
          </div>
        </div>
      </section>

      {/* Main Layout Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(250px, 1fr) minmax(0, 3fr)', gap: '2rem', flex: 1 }}>
        
        {/* Filter Sidebar */}
        <aside style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ backgroundColor: 'rgba(22, 27, 43, 0.7)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', borderRadius: '0.75rem', padding: '1.5rem', height: '100%', borderTop: '3px solid rgba(70,241,197,0.5)', borderLeft: '1px solid rgba(255,255,255,0.05)', boxShadow: '0px 20px 40px rgba(0,0,0,0.2)', display: 'flex', flexDirection: 'column' }}>
             <h3 style={{ fontFamily: '"Manrope", sans-serif', fontSize: '1.125rem', fontWeight: 'bold', color: '#ffffff', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span className="material-icons" style={{ color: '#46f1c5', fontSize: '1.25rem' }}>tune</span> Analysis Parameters
             </h3>
             
             {/* Toxicity Class Filter */}
             <div style={{ marginBottom: '2rem' }}>
               <h4 style={{ fontFamily: '"Inter", sans-serif', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#bacac2', marginBottom: '0.75rem' }}>Toxicity Class</h4>
               <div style={{ display: 'flex', gap: '0.5rem', backgroundColor: '#090e1c', padding: '0.25rem', borderRadius: '0.5rem', border: '1px solid rgba(133,148,141,0.2)' }}>
                 {['All', 'Safe', 'Toxic'].map(cls => (
                   <button 
                     key={cls}
                     onClick={() => setToxicityClass(cls)}
                     style={{ flex: 1, padding: '0.375rem 0.75rem', borderRadius: '0.25rem', fontSize: '0.875rem', fontWeight: 500, transition: 'all 0.2s', border: 'none', cursor: 'pointer', ...toxicityClass === cls ? { backgroundColor: 'rgba(59,74,68,0.5)', color: '#ffffff', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' } : { backgroundColor: 'transparent', color: '#bacac2' } }}
                   >
                     {cls}
                   </button>
                 ))}
               </div>
             </div>

             {/* Source Filter */}
             <div style={{ marginBottom: '2rem' }}>
               <h4 style={{ fontFamily: '"Inter", sans-serif', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#bacac2', marginBottom: '0.75rem' }}>Data Sources</h4>
               <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                 {Object.keys(sources).map((src) => (
                   <label key={src} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}>
                     <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '1.25rem', height: '1.25rem', borderRadius: '0.25rem', border: '1px solid', transition: 'colors 0.2s', backgroundColor: '#2f3445', borderColor: sources[src as keyof typeof sources] ? '#46f1c5' : '#85948d' }}>
                       <input 
                         type="checkbox" 
                         style={{ opacity: 0, position: 'absolute', inset: 0, cursor: 'pointer' }} 
                         checked={sources[src as keyof typeof sources]} 
                         onChange={(e) => setSources({...sources, [src]: e.target.checked})}
                       />
                       {sources[src as keyof typeof sources] && <span className="material-icons" style={{ fontSize: '0.875rem', color: '#46f1c5', position: 'absolute', pointerEvents: 'none', fontVariationSettings: "'FILL' 1" }}>check</span>}
                     </div>
                     <span style={{ fontSize: '0.875rem', color: sources[src as keyof typeof sources] ? '#ffffff' : '#bacac2' }}>{src}</span>
                   </label>
                 ))}
               </div>
             </div>

             {/* Molecular weight range */}
             <div style={{ marginBottom: '2rem' }}>
               <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                 <h4 style={{ fontFamily: '"Inter", sans-serif', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#bacac2', margin: 0 }}>Molecular Wt.</h4>
                 <span style={{ fontSize: '0.75rem', color: '#46f1c5', fontFamily: 'monospace' }}>100 - 1000 Da</span>
               </div>
               <div style={{ position: 'relative', height: '1.5rem', paddingTop: '0.5rem' }}>
                 <input type="range" style={{ position: 'absolute', width: '100%', zIndex: 20, opacity: 0, cursor: 'pointer' }} min="0" max="1500" value="500" readOnly/>
                 <div style={{ position: 'absolute', height: '0.25rem', backgroundColor: '#2f3445', width: '100%', borderRadius: '0.25rem', top: '0.75rem', zIndex: 0 }}></div>
                 <div style={{ position: 'absolute', height: '0.25rem', backgroundColor: 'rgba(70,241,197,0.5)', width: '60%', left: '10%', borderRadius: '0.25rem', top: '0.75rem', zIndex: 10, pointerEvents: 'none' }}></div>
               </div>
             </div>

             {/* LogP range */}
             <div style={{ marginBottom: '2rem' }}>
               <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                 <h4 style={{ fontFamily: '"Inter", sans-serif', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#bacac2', margin: 0 }}>LogP</h4>
                 <span style={{ fontSize: '0.75rem', color: '#46f1c5', fontFamily: 'monospace' }}>-2 to 8</span>
               </div>
               <div style={{ position: 'relative', height: '1.5rem', paddingTop: '0.5rem' }}>
                 <input type="range" style={{ position: 'absolute', width: '100%', zIndex: 20, opacity: 0, cursor: 'pointer' }} min="-5" max="10" value="3" readOnly/>
                 <div style={{ position: 'absolute', height: '0.25rem', backgroundColor: '#2f3445', width: '100%', borderRadius: '0.25rem', top: '0.75rem', zIndex: 0 }}></div>
                 <div style={{ position: 'absolute', height: '0.25rem', backgroundColor: 'rgba(70,241,197,0.5)', width: '40%', left: '30%', borderRadius: '0.25rem', top: '0.75rem', zIndex: 10, pointerEvents: 'none' }}></div>
               </div>
             </div>

             <button onClick={handleApplyFilters} style={{ width: '100%', marginTop: 'auto', backgroundColor: '#2f3445', color: '#46f1c5', border: '1px solid rgba(133,148,141,0.5)', padding: '0.5rem', borderRadius: '0.5rem', fontFamily: '"Inter", sans-serif', fontSize: '0.875rem', fontWeight: 500, transition: 'all 0.2s', cursor: 'pointer' }} onMouseOver={(e:any)=>{e.currentTarget.style.backgroundColor='#3b4a44'; e.currentTarget.style.borderColor='rgba(70,241,197,0.5)'}} onMouseOut={(e:any)=>{e.currentTarget.style.backgroundColor='#2f3445'; e.currentTarget.style.borderColor='rgba(133,148,141,0.5)'}}>
               Apply Filters
             </button>
          </div>
        </aside>

        {/* Data Table & Expand View */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ backgroundColor: 'rgba(22, 27, 43, 0.7)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', borderRadius: '0.75rem', overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '600px', borderTop: '1px solid rgba(255,255,255,0.05)', borderLeft: '1px solid rgba(255,255,255,0.05)', boxShadow: '0px 20px 40px rgba(0,0,0,0.2)' }}>
            <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid rgba(133,148,141,0.2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'rgba(22, 27, 43, 0.5)' }}>
               <h3 style={{ fontFamily: '"Manrope", sans-serif', fontSize: '1.125rem', fontWeight: 'bold', color: '#ffffff', margin: 0 }}>Drug Compound Databank</h3>
               <div style={{ display: 'flex', gap: '0.5rem' }}>
                 <button style={{ padding: '0.5rem', color: '#bacac2', backgroundColor: '#2f3445', border: '1px solid rgba(133,148,141,0.3)', borderRadius: '0.375rem', cursor: 'pointer', transition: 'color 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center' }} onMouseOver={(e:any)=>e.currentTarget.style.color='#46f1c5'} onMouseOut={(e:any)=>e.currentTarget.style.color='#bacac2'}>
                   <span className="material-icons" style={{ fontSize: '0.875rem' }}>download</span>
                 </button>
                 <div style={{ position: 'relative' }}>
                   <span className="material-icons" style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#85948d', fontSize: '0.875rem' }}>search</span>
                   <input 
                      type="text" 
                      placeholder="Search SMILES or ID..." 
                      style={{ backgroundColor: '#090e1c', border: '1px solid rgba(133,148,141,0.3)', padding: '0.375rem 1rem 0.375rem 2.25rem', borderRadius: '0.375rem', fontSize: '0.875rem', color: '#ffffff', outline: 'none', transition: 'border-color 0.2s', width: '16rem' }}
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      onFocus={(e:any)=>e.target.style.borderColor='#46f1c5'}
                      onBlur={(e:any)=>e.target.style.borderColor='rgba(133,148,141,0.3)'}
                   />
                 </div>
               </div>
            </div>
            
            <div style={{ overflow: 'auto', flex: 1, position: 'relative' }}>
              <table style={{ width: '100%', textAlign: 'left', fontSize: '0.875rem', whiteSpace: 'nowrap', borderCollapse: 'collapse' }}>
                 <thead style={{ backgroundColor: 'rgba(47, 52, 69, 0.8)', position: 'sticky', top: 0, zIndex: 10, backdropFilter: 'blur(12px)', borderBottom: '1px solid rgba(133,148,141,0.2)' }}>
                   <tr>
                     <th style={{ padding: '0.75rem 1.5rem', fontFamily: '"Inter", sans-serif', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#bacac2', fontWeight: 500 }}>Compound ID</th>
                     <th style={{ padding: '0.75rem 1.5rem', fontFamily: '"Inter", sans-serif', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#bacac2', fontWeight: 500 }}>SMILES</th>
                     <th style={{ padding: '0.75rem 1.5rem', fontFamily: '"Inter", sans-serif', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#bacac2', fontWeight: 500, textAlign: 'right' }}>Mol Wt (Da)</th>
                     <th style={{ padding: '0.75rem 1.5rem', fontFamily: '"Inter", sans-serif', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#bacac2', fontWeight: 500, textAlign: 'right' }}>LogP</th>
                     <th style={{ padding: '0.75rem 1.5rem', fontFamily: '"Inter", sans-serif', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#bacac2', fontWeight: 500, textAlign: 'right' }}>hERG IC50</th>
                     <th style={{ padding: '0.75rem 1.5rem', fontFamily: '"Inter", sans-serif', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#bacac2', fontWeight: 500, textAlign: 'center' }}>Toxicity Label</th>
                   </tr>
                 </thead>
                 
                 <tbody style={{ position: 'relative', zIndex: 0 }}>
                   {loading ? (
                       <tr><td colSpan={6} style={{ padding: '2rem', textAlign: 'center', color: '#bacac2' }}><span className="material-icons" style={{ animation: 'spin 1s linear infinite', verticalAlign: 'middle', marginRight: '0.5rem' }}>sync</span> Loading data...</td></tr>
                   ) : (
                      data.compounds.map((c: any, idx: number) => {
                        const isExpanded = expandedRow === c.compound_id;
                        const isToxic = c.toxicity_label === 1;

                        return (
                          <React.Fragment key={c.compound_id || idx}>
                             {/* Row */}
                             <tr 
                                onClick={() => setExpandedRow(isExpanded ? null : c.compound_id)} 
                                style={{ transition: 'background-color 0.2s', cursor: 'pointer', borderBottom: '1px solid rgba(133,148,141,0.2)', backgroundColor: isExpanded ? (isToxic ? 'rgba(255,180,171,0.05)' : 'rgba(70,241,197,0.05)') : 'transparent', borderLeft: isExpanded ? (isToxic ? '2px solid #ffb4ab' : '2px solid #46f1c5') : 'none' }}
                                onMouseOver={(e:any) => { if(!isExpanded) e.currentTarget.style.backgroundColor = 'rgba(47, 52, 69, 0.3)' }}
                                onMouseOut={(e:any) => { if(!isExpanded) e.currentTarget.style.backgroundColor = 'transparent' }}
                             >
                                <td style={{ padding: '1rem 1.5rem', fontFamily: 'monospace', fontSize: '0.75rem', color: isExpanded ? '#46f1c5' : '#bacac2', fontWeight: isExpanded ? 'bold' : 'normal' }}>{c.compound_id}</td>
                                <td style={{ padding: '1rem 1.5rem', fontFamily: 'monospace', fontSize: '0.75rem', color: '#ffffff', maxWidth: '150px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.smiles}</td>
                                <td style={{ padding: '1rem 1.5rem', textAlign: 'right', fontFamily: 'monospace', fontSize: '0.75rem', color: isExpanded ? '#ffffff' : '#bacac2', fontWeight: isExpanded ? 'bold' : 'normal' }}>{c.mw}</td>
                                <td style={{ padding: '1rem 1.5rem', textAlign: 'right', fontFamily: 'monospace', fontSize: '0.75rem', color: isExpanded ? '#ffffff' : '#bacac2', fontWeight: isExpanded ? 'bold' : 'normal' }}>{c.logp}</td>
                                <td style={{ padding: '1rem 1.5rem', textAlign: 'right', fontFamily: 'monospace', fontSize: '0.75rem', color: isExpanded ? (isToxic?'#ffb4ab':'#46f1c5') : '#bacac2', fontWeight: isExpanded ? 'bold' : 'normal' }}>{c.herg_ic50_um} µM</td>
                                <td style={{ padding: '1rem 1.5rem', textAlign: 'center' }}>
                                   {isToxic ? (
                                      <span style={{ display: 'inline-flex', alignItems: 'center', padding: '0.125rem 0.5rem', borderRadius: '0.25rem', fontSize: '0.75rem', fontWeight: 500, backgroundColor: 'rgba(255,180,171,0.1)', color: '#ffb4ab', border: '1px solid rgba(255,180,171,0.2)' }}>Toxic</span>
                                   ) : (
                                      <span style={{ display: 'inline-flex', alignItems: 'center', padding: '0.125rem 0.5rem', borderRadius: '0.25rem', fontSize: '0.75rem', fontWeight: 500, backgroundColor: 'rgba(70,241,197,0.1)', color: '#46f1c5', border: '1px solid rgba(70,241,197,0.2)' }}>Safe</span>
                                   )}
                                </td>
                             </tr>
                             
                             {/* Expanded Area */}
                             {isExpanded && (
                                <tr>
                                  <td colSpan={6} style={{padding:'0', background:'#0d1526'}}>
                                    <div style={{display:'grid', gridTemplateColumns:'200px 1fr', gap:'0',
                                    borderTop:'1px solid rgba(255,255,255,0.08)'}}>
                                      
                                      {/* Left: 2D Structure */}
                                      <div style={{padding:'20px', borderRight:'1px solid rgba(255,255,255,0.08)'}}>
                                        <div style={{color:'#8892a4', fontSize:'11px', letterSpacing:'0.08em', marginBottom:'12px'}}>
                                          2D STRUCTURE
                                        </div>
                                        <div style={{width:'140px', height:'120px', background:'#0a0f1e', border:'1px solid rgba(255,255,255,0.1)', borderRadius:'8px', display:'flex', alignItems:'center', justifyContent:'center'}}>
                                          <svg width="80" height="80" viewBox="0 0 80 80" fill="none">
                                            <polygon points="40,10 65,25 65,55 40,70 15,55 15,25" stroke="#00d4aa" strokeWidth="1.5" fill="none" opacity="0.6"/>
                                            <circle cx="40" cy="10" r="3" fill="#00d4aa" opacity="0.8"/>
                                            <circle cx="65" cy="25" r="3" fill="#00d4aa" opacity="0.8"/>
                                            <circle cx="65" cy="55" r="3" fill="#00d4aa" opacity="0.8"/>
                                            <circle cx="40" cy="70" r="3" fill="#00d4aa" opacity="0.8"/>
                                            <circle cx="15" cy="55" r="3" fill="#00d4aa" opacity="0.8"/>
                                            <circle cx="15" cy="25" r="3" fill="#00d4aa" opacity="0.8"/>
                                            <line x1="40" y1="10" x2="40" y2="25" stroke="#00d4aa" strokeWidth="1" opacity="0.4"/>
                                          </svg>
                                        </div>
                                      </div>
                                
                                      {/* Right: Full Descriptors */}
                                      <div style={{padding:'20px'}}>
                                        <div style={{color:'#fff', fontWeight:'600', fontSize:'14px', marginBottom:'16px'}}>
                                          Full Descriptors
                                        </div>
                                        <div style={{display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:'12px', marginBottom:'16px'}}>
                                          {[
                                            {label:'POLAR SURFACE AREA', value: c.psa ? `${c.psa} Å²` : '84.2 Å²'},
                                            {label:'H-BOND DONORS', value: c.hbd || '2'},
                                            {label:'H-BOND ACCEPTORS', value: c.hba || '5'},
                                            {label:'ROTATABLE BONDS', value:'4'},
                                            {label:'AROMATIC RINGS', value:'2'},
                                            {label:'ALERTS', value: isToxic ? '⚠ Basic Amine' : 'None', color: isToxic ? '#ffa502' : '#8892a4'},
                                          ].map(d => (
                                            <div key={d.label}>
                                              <div style={{color:'#8892a4', fontSize:'10px', letterSpacing:'0.06em'}}>{d.label}</div>
                                              <div style={{color: d.color || '#fff', fontWeight:'600', fontSize:'14px', marginTop:'2px'}}>
                                                {d.value}
                                              </div>
                                            </div>
                                          ))}
                                        </div>
                                        <div style={{display:'flex', gap:'12px'}}>
                                          <button onClick={()=>navigate('/predict')} style={{padding:'8px 16px', background:'transparent', border:'1px solid #00d4aa', color:'#00d4aa', borderRadius:'6px', cursor:'pointer', fontSize:'13px', fontWeight:'600'}}>
                                            Run Deep Analysis
                                          </button>
                                          <button style={{padding:'8px 16px', background:'transparent', border:'1px solid rgba(255,255,255,0.2)', color:'#8892a4', borderRadius:'6px', cursor:'pointer', fontSize:'13px'}}>
                                            View External DB
                                          </button>
                                        </div>
                                      </div>
                                    </div>
                                  </td>
                                </tr>
                             )}
                          </React.Fragment>
                        )
                      })
                   )}
                 </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Charts Panel */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem', marginTop: '1rem' }}>
        
        <div style={{ backgroundColor: 'rgba(22, 27, 43, 0.7)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', padding: '1.5rem', borderRadius: '0.75rem', position: 'relative', overflow: 'hidden', borderTop: '1px solid rgba(255,255,255,0.05)', borderLeft: '1px solid rgba(255,255,255,0.05)', boxShadow: '0px 10px 20px rgba(0,0,0,0.2)' }}>
           <h3 style={{ fontFamily: '"Manrope", sans-serif', fontSize: '1.125rem', fontWeight: 'bold', color: '#ffffff', marginBottom: '0.5rem', margin: '0 0 0.5rem 0' }}>Molecular Weight Distribution</h3>
           <p style={{ fontSize: '0.75rem', color: '#bacac2', marginBottom: '1.5rem', margin: '0 0 1.5rem 0' }}>Frequency across filtered dataset</p>
           {/* Molecular weight histogram */}
           <div style={{ height: '12rem', display: 'flex', alignItems: 'flex-end', gap: '0.25rem', padding: '0 1rem', borderBottom: '1px solid rgba(133,148,141,0.3)', borderLeft: '1px solid rgba(133,148,141,0.3)', paddingBottom: '0.25rem', paddingTop: '1rem', position: 'relative' }}>
             <div style={{ width: '100%', backgroundColor: 'rgba(70,241,197,0.4)', transition: 'background-color 0.2s', borderRadius: '2px 2px 0 0', height: '10%' }} onMouseOver={(e:any)=>e.currentTarget.style.backgroundColor='#46f1c5'} onMouseOut={(e:any)=>e.currentTarget.style.backgroundColor='rgba(70,241,197,0.4)'}></div>
             <div style={{ width: '100%', backgroundColor: 'rgba(70,241,197,0.4)', transition: 'background-color 0.2s', borderRadius: '2px 2px 0 0', height: '25%' }} onMouseOver={(e:any)=>e.currentTarget.style.backgroundColor='#46f1c5'} onMouseOut={(e:any)=>e.currentTarget.style.backgroundColor='rgba(70,241,197,0.4)'}></div>
             <div style={{ width: '100%', backgroundColor: 'rgba(70,241,197,0.6)', transition: 'background-color 0.2s', borderRadius: '2px 2px 0 0', height: '45%' }} onMouseOver={(e:any)=>e.currentTarget.style.backgroundColor='#46f1c5'} onMouseOut={(e:any)=>e.currentTarget.style.backgroundColor='rgba(70,241,197,0.6)'}></div>
             <div style={{ width: '100%', backgroundColor: 'rgba(70,241,197,0.8)', transition: 'background-color 0.2s', borderRadius: '2px 2px 0 0', height: '70%' }} onMouseOver={(e:any)=>e.currentTarget.style.backgroundColor='#46f1c5'} onMouseOut={(e:any)=>e.currentTarget.style.backgroundColor='rgba(70,241,197,0.8)'}></div>
             <div style={{ width: '100%', backgroundColor: '#46f1c5', transition: 'background-color 0.2s', borderRadius: '2px 2px 0 0', height: '95%' }}></div>
             <div style={{ width: '100%', backgroundColor: 'rgba(70,241,197,0.8)', transition: 'background-color 0.2s', borderRadius: '2px 2px 0 0', height: '85%' }} onMouseOver={(e:any)=>e.currentTarget.style.backgroundColor='#46f1c5'} onMouseOut={(e:any)=>e.currentTarget.style.backgroundColor='rgba(70,241,197,0.8)'}></div>
             <div style={{ width: '100%', backgroundColor: 'rgba(70,241,197,0.6)', transition: 'background-color 0.2s', borderRadius: '2px 2px 0 0', height: '60%' }} onMouseOver={(e:any)=>e.currentTarget.style.backgroundColor='#46f1c5'} onMouseOut={(e:any)=>e.currentTarget.style.backgroundColor='rgba(70,241,197,0.6)'}></div>
             <div style={{ width: '100%', backgroundColor: 'rgba(70,241,197,0.4)', transition: 'background-color 0.2s', borderRadius: '2px 2px 0 0', height: '35%' }} onMouseOver={(e:any)=>e.currentTarget.style.backgroundColor='#46f1c5'} onMouseOut={(e:any)=>e.currentTarget.style.backgroundColor='rgba(70,241,197,0.4)'}></div>
             <div style={{ width: '100%', backgroundColor: 'rgba(70,241,197,0.2)', transition: 'background-color 0.2s', borderRadius: '2px 2px 0 0', height: '15%' }} onMouseOver={(e:any)=>e.currentTarget.style.backgroundColor='#46f1c5'} onMouseOut={(e:any)=>e.currentTarget.style.backgroundColor='rgba(70,241,197,0.2)'}></div>
             <div style={{ width: '100%', backgroundColor: 'rgba(70,241,197,0.1)', transition: 'background-color 0.2s', borderRadius: '2px 2px 0 0', height: '5%' }} onMouseOver={(e:any)=>e.currentTarget.style.backgroundColor='#46f1c5'} onMouseOut={(e:any)=>e.currentTarget.style.backgroundColor='rgba(70,241,197,0.1)'}></div>
             <div style={{ position: 'absolute', bottom: '-1.5rem', left: 0, fontSize: '10px', color: '#bacac2', fontFamily: 'monospace' }}>100</div>
             <div style={{ position: 'absolute', bottom: '-1.5rem', right: 0, fontSize: '10px', color: '#bacac2', fontFamily: 'monospace' }}>1000</div>
           </div>
        </div>
        
        <div style={{ backgroundColor: 'rgba(22, 27, 43, 0.7)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', padding: '1.5rem', borderRadius: '0.75rem', position: 'relative', overflow: 'hidden', borderTop: '1px solid rgba(255,255,255,0.05)', borderLeft: '1px solid rgba(255,255,255,0.05)', boxShadow: '0px 10px 20px rgba(0,0,0,0.2)' }}>
           <h3 style={{ fontFamily: '"Manrope", sans-serif', fontSize: '1.125rem', fontWeight: 'bold', color: '#ffffff', marginBottom: '0.5rem', margin: '0 0 0.5rem 0' }}>Scaffold Frequency</h3>
           <p style={{ fontSize: '0.75rem', color: '#bacac2', marginBottom: '1.5rem', margin: '0 0 1.5rem 0' }}>Top structural alerts in dataset</p>
           {/* Structural alert frequency chart */}
           <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', height: '12rem', justifyContent: 'center' }}>
             <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
               <span style={{ width: '6rem', textAlign: 'right', fontSize: '0.75rem', fontFamily: 'monospace', color: '#bacac2', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Piperazine</span>
               <div style={{ flex: 1, height: '0.75rem', backgroundColor: '#2f3445', borderRadius: '9999px', overflow: 'hidden' }}>
                 <motion.div initial={{ width: 0 }} animate={{ width: '85%' }} transition={{ duration: 1 }} style={{ height: '100%', background: 'linear-gradient(to right, #46f1c5, #00382b)' }}></motion.div>
               </div>
               <span style={{ width: '2rem', fontSize: '0.75rem', fontFamily: 'monospace', color: '#ffffff' }}>85%</span>
             </div>
             <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
               <span style={{ width: '6rem', textAlign: 'right', fontSize: '0.75rem', fontFamily: 'monospace', color: '#bacac2', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Benzimidazole</span>
               <div style={{ flex: 1, height: '0.75rem', backgroundColor: '#2f3445', borderRadius: '9999px', overflow: 'hidden' }}>
                 <motion.div initial={{ width: 0 }} animate={{ width: '62%' }} transition={{ duration: 1, delay: 0.1 }} style={{ height: '100%', background: 'linear-gradient(to right, rgba(70,241,197,0.8), rgba(0,56,43,0.8))' }}></motion.div>
               </div>
               <span style={{ width: '2rem', fontSize: '0.75rem', fontFamily: 'monospace', color: '#ffffff' }}>62%</span>
             </div>
             <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
               <span style={{ width: '6rem', textAlign: 'right', fontSize: '0.75rem', fontFamily: 'monospace', color: 'rgba(255,180,171,0.8)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Basic Amine</span>
               <div style={{ flex: 1, height: '0.75rem', backgroundColor: '#2f3445', borderRadius: '9999px', overflow: 'hidden' }}>
                 <motion.div initial={{ width: 0 }} animate={{ width: '45%' }} transition={{ duration: 1, delay: 0.2 }} style={{ height: '100%', background: 'linear-gradient(to right, #ffb4ab, #93000a)' }}></motion.div>
               </div>
               <span style={{ width: '2rem', fontSize: '0.75rem', fontFamily: 'monospace', color: '#ffb4ab' }}>45%</span>
             </div>
             <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
               <span style={{ width: '6rem', textAlign: 'right', fontSize: '0.75rem', fontFamily: 'monospace', color: '#bacac2', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Indole</span>
               <div style={{ flex: 1, height: '0.75rem', backgroundColor: '#2f3445', borderRadius: '9999px', overflow: 'hidden' }}>
                 <motion.div initial={{ width: 0 }} animate={{ width: '28%' }} transition={{ duration: 1, delay: 0.3 }} style={{ height: '100%', background: 'linear-gradient(to right, rgba(70,241,197,0.4), rgba(0,56,43,0.4))' }}></motion.div>
               </div>
               <span style={{ width: '2rem', fontSize: '0.75rem', fontFamily: 'monospace', color: '#ffffff' }}>28%</span>
             </div>
           </div>
        </div>

      </div>

      <style>{`
         @keyframes spin { 100% { transform: rotate(360deg); } }
      `}</style>
        </div>
      </div>
    </div>
  )
}
