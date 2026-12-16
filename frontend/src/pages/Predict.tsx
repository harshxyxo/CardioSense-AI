import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate, useSearchParams } from 'react-router-dom'
import apiClient from '../api/client'

const PRESETS = [
  { name: 'Aspirin', smiles: 'CC(=O)Oc1ccccc1C(=O)O' },
  { name: 'Metoprolol', smiles: 'CC(C)NCC(O)COc1ccc(CCCOC)cc1' },
  { name: 'Dofetilide', smiles: 'CN(C)CCc1ccc(NS(=O)(=O)c2ccc(NC(=O)c3cnccn3)cc2)cc1' }
];

export default function Predict() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [smiles, setSmiles] = useState(searchParams.get('smiles') || '');
  const [model, setModel] = useState('xgboost');
  const [confidence, setConfidence] = useState(50);
  const [includeHeatmap, setIncludeHeatmap] = useState(true);
  const [generatePdf, setGeneratePdf] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [previewSvg, setPreviewSvg] = useState('');
  const [health,setHealth]=useState<any>(null);
  const [previewError,setPreviewError]=useState<string|null>(null);
  const [drawOpen,setDrawOpen]=useState(false);

  React.useEffect(()=>{apiClient.get('/api/health').then(r=>setHealth(r.data)).catch(()=>setHealth(null))},[]);

  React.useEffect(() => {
    if (smiles.trim().length < 2) {
      setPreviewSvg('');
      return;
    }
    const timer = setTimeout(() => {
      apiClient
        .post('/api/structure/image', { smiles })
        .then((res) => {setPreviewSvg(res.data.svg);setPreviewError(null)})
        .catch((e) => {setPreviewSvg('');setPreviewError(e.message)});
    }, 500);
    return () => clearTimeout(timer);
  }, [smiles]);

  const handleAnalyze = async () => {
    if (!smiles.trim()) return;
    setIsAnalyzing(true);
    setErrorMsg(null);
    try {
      const { data } = await apiClient.post('/api/predict', {
        smiles,
        model,
        threshold: confidence / 100,
        include_heatmap: includeHeatmap,
      });
      if (generatePdf && data.analysis_id) {
        window.open(`${apiClient.defaults.baseURL}/api/predict/${data.analysis_id}/pdf`, '_blank');
      }
      navigate(`/results?id=${data.analysis_id}`, { state: { prediction: data } });
    } catch (e: any) {
      setErrorMsg(e.message || 'Prediction failed');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <>

      <div style={{ display: 'flex', flexDirection: 'column', maxWidth: '80rem', margin: '0 auto', padding: '2rem 2rem', height: '100%', position: 'relative' }}>
      {/* Subtle Micro-Grid Overlay for Background */}
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: 0.05, backgroundImage: "linear-gradient(to right, #3b4a44 1px, transparent 1px), linear-gradient(to bottom, #3b4a44 1px, transparent 1px)", backgroundSize: "24px 24px" }}></div>
      
      <div style={{ position: 'relative', zIndex: 10, display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '32px', padding: '32px 48px',width:'100%',maxWidth:1600,margin:'0 auto',boxSizing:'border-box' }}>
        {/* Left Column: Chemical Input (60%) */}
        <section style={{ width: '100%', flex: '1 1 60%', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
            <h1 style={{ fontFamily: '"Manrope", sans-serif', fontSize: '3rem', fontWeight: 800, letterSpacing: '-0.025em', color: '#ffffff', margin: '0 0 0.5rem 0' }}>Chemical Input</h1>
            <p style={{ fontFamily: '"Inter", sans-serif', color: '#bacac2', fontSize: '0.875rem', margin: 0 }}>Enter SMILES notation or draw structure for toxicity prediction.</p>
          </motion.div>

          {/* Example Chips */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
            {PRESETS.map((preset) => (
              <button 
                key={preset.name}
                onClick={() => setSmiles(preset.smiles)}
                style={{ backgroundColor: '#25293a', border: '1px solid rgba(59,74,68,0.15)', color: '#46f1c5', fontSize: '0.75rem', fontFamily: '"Inter", sans-serif', padding: '0.5rem 1rem', borderRadius: '9999px', transition: 'background-color 0.2s', display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}
                onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#2f3445'}
                onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#25293a'}
              >
                <span className="material-icons" style={{ fontSize: '16px' }}>science</span> {preset.name}
              </button>
            ))}
          </motion.div>

          {/* Input Area Glassmorphic Card */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} style={{ backgroundColor: 'rgba(22, 27, 43, 0.7)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', borderRadius: '0.75rem', borderTop: '1px solid rgba(133,148,141,0.2)', borderLeft: '1px solid rgba(133,148,141,0.2)', padding: '1.5rem', position: 'relative', overflow: 'hidden', boxShadow: '0px 20px 40px rgba(40,223,181,0.03)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <label style={{ fontFamily: '"Manrope", sans-serif', fontSize: '0.875rem', fontWeight: 600, color: '#dee1f7', letterSpacing: '0.025em', textTransform: 'uppercase' }}>SMILES String</label>
              <button onClick={()=>setDrawOpen(v=>!v)} style={{ color: '#46f1c5', fontSize: '0.875rem', fontFamily: '"Inter", sans-serif', display: 'flex', alignItems: 'center', gap: '0.25rem', transition: 'color 0.2s', backgroundColor: 'transparent', border: 'none', cursor: 'pointer', padding: 0 }}
                onMouseOver={(e) => e.currentTarget.style.color = '#55fcd0'}
                onMouseOut={(e) => e.currentTarget.style.color = '#46f1c5'}
              >
                <span className="material-icons" style={{ fontSize: '18px' }}>draw</span> Draw Structure
              </button>
            </div>
            
            <div style={{ position: 'relative' }}>
              <textarea 
                value={smiles}
                onChange={e => setSmiles(e.target.value)}
                style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#2f3445', color: '#55fcd0', fontFamily: 'monospace', fontSize: '0.875rem', borderRadius: '0.5rem', padding: '1rem 1rem 1rem 1.5rem', border: 'none', resize: 'none', height: '8rem', outline: 'none' }}
                placeholder="Enter SMILES e.g., CC(=O)OC1=CC=CC=C1C(=O)O"
              />
            </div>

            {/* Molecular Preview Area */}
            <div style={{ marginTop: '1.5rem' }}>
              <h3 style={{ fontFamily: '"Manrope", sans-serif', fontSize: '0.75rem', fontWeight: 600, color: '#bacac2', letterSpacing: '0.025em', textTransform: 'uppercase', marginBottom: '0.75rem', marginTop: 0 }}>Molecular Preview</h3>
              {previewError&&<div style={{color:'#ffb4ab',fontSize12,marginBottom:8}}>Invalid SMILES: {previewError}</div>}
              {drawOpen&&<div style={{height:260,border:'1px solid rgba(59,74,68,.2)',borderRadius:8,marginBottom:12,overflow:'hidden'}} dangerouslySetInnerHTML={{__html:previewSvg}} />}
              <div style={{ height: drawOpen?'12rem':'12rem', backgroundColor:'#2f3445', borderRadius:'0.5rem',border:'1px solid rgba(59,74,68,.15)',display:'flex',alignItems:'center',justifyContent:'center',position:'relative',overflow:'hidden'}}>
                <div style={{ position: 'absolute', inset: 0, opacity: 0.2, backgroundImage: "radial-gradient(circle at center, #28dfb5 0%, transparent 60%)" }}></div>
                {previewSvg ? (
                  <div dangerouslySetInnerHTML={{ __html: previewSvg }} style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', opacity: 0.9, zIndex: 10, boxSizing: 'border-box' }} />
                ) : (
                  <svg style={{ color: '#46f1c5', stroke: 'currentColor', fill: 'none', zIndex: 10 }} height="120" strokeWidth="2" viewBox="0 0 100 100" width="120">
                    <polygon points="50,10 90,30 90,70 50,90 10,70 10,30"></polygon>
                    <line x1="50" x2="50" y1="10" y2="50"></line>
                    <line x1="10" x2="50" y1="30" y2="50"></line>
                    <line x1="90" x2="50" y1="30" y2="50"></line>
                    <circle style={{ fill: '#46f1c5' }} cx="50" cy="50" r="4"></circle>
                    <circle style={{ fill: '#46f1c5' }} cx="50" cy="10" r="4"></circle>
                    <circle style={{ fill: '#46f1c5' }} cx="10" cy="30" r="4"></circle>
                    <circle style={{ fill: '#46f1c5' }} cx="90" cy="30" r="4"></circle>
                  </svg>
                )}
              </div>
            </div>
          </motion.div>
        </section>

        {/* Right Column: Analysis Settings (40%) */}
        <aside style={{ width: '100%', flex: '1 1 35%', display: 'flex', flexDirection: 'column' }}>
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }} style={{ backgroundColor: 'rgba(22, 27, 43, 0.7)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', borderRadius: '0.75rem', borderTop: '1px solid rgba(133,148,141,0.2)', borderLeft: '1px solid rgba(133,148,141,0.2)', padding: '2rem', boxShadow: '0px 20px 40px rgba(40,223,181,0.05)', flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              <h2 style={{ fontFamily: '"Manrope", sans-serif', fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.025em', color: '#ffffff', display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid rgba(59,74,68,0.15)', paddingBottom: '1rem', margin: 0 }}>
                <span className="material-icons" style={{ color: '#46f1c5' }}>tune</span> Analysis Settings
              </h2>
              
              {/* Model Selector */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <label style={{ fontFamily: '"Manrope", sans-serif', fontSize: '0.75rem', fontWeight: 600, color: '#bacac2', letterSpacing: '0.025em', textTransform: 'uppercase', display: 'block' }}>Prediction Model</label>
                <div style={{ position: 'relative' }}>
                  <select value={model} onChange={e => setModel(e.target.value)} style={{ width: '100%', boxSizing: 'border-box', backgroundColor: '#1a2235', color: '#ffffff', fontFamily: '"Inter", sans-serif', fontSize: '0.875rem', borderRadius: '0.5rem', padding: '0.75rem 1rem', appearance: 'none', border: '1px solid rgba(0,212,170,0.3)', outline: 'none', cursor: 'pointer' }}>
                    <option value="transformer" disabled={!health?.models?.transformer}>Transformer{health?.models?.transformer?'':' (not trained)'}</option>
                    <option value="rf" disabled={!health?.models?.rf}>Random Forest{health?.models?.rf?'':' (not trained)'}</option>
                    <option value="xgboost" disabled={!health?.models?.xgboost}>XGBoost{health?.models?.xgboost?'':' (not trained)'}</option>
                  </select>
                  <div style={{ pointerEvents: 'none', position: 'absolute', right: 0, display: 'flex', alignItems: 'center', padding: '0 0.75rem', color: '#85948d' }}>
                    <span className="material-icons">expand_more</span>
                  </div>
                </div>
              </div>

              {/* Confidence Slider */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label style={{ fontFamily: '"Manrope", sans-serif', fontSize: '0.75rem', fontWeight: 600, color: '#bacac2', letterSpacing: '0.025em', textTransform: 'uppercase' }}>Decision Threshold</label>
                  <span style={{ fontFamily: 'monospace', color: '#46f1c5', fontSize: '0.75rem' }}>{confidence}%</span>
                </div>
                <input 
                  type="range" min="1" max="99" value={confidence} onChange={e => setConfidence(parseInt(e.target.value))}
                  style={{ width: '100%', height: '0.25rem', backgroundColor: '#2f3445', borderRadius: '0.5rem', appearance: 'none', outline: 'none', cursor: 'pointer', accentColor: '#46f1c5' }} 
                />
              </div>

              {/* Toggles */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', paddingTop: '1rem', borderTop: '1px solid rgba(59,74,68,0.15)' }}>
                <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
                  <span style={{ fontFamily: '"Inter", sans-serif', fontSize: '0.875rem', color: '#dee1f7', transition: 'color 0.2s' }}>Include Attention Heatmap</span>
                  <div style={{ position: 'relative' }}>
                    <input type="checkbox" checked={includeHeatmap} onChange={() => setIncludeHeatmap(!includeHeatmap)} style={{ position: 'absolute', width: '1px', height: '1px', padding: 0, margin: '-1px', overflow: 'hidden', clip: 'rect(0, 0, 0, 0)', whiteSpace: 'nowrap', borderWidth: 0 }}/>
                    <div style={{ width: '2.5rem', height: '1.25rem', backgroundColor: includeHeatmap ? '#00d4aa' : '#2f3445', borderRadius: '9999px', transition: 'all 0.2s', border: '1px solid rgba(59,74,68,0.2)', position: 'relative' }}>
                      <div style={{ position: 'absolute', top: '2px', left: includeHeatmap ? '1.25rem' : '2px', backgroundColor: includeHeatmap ? '#00382b' : '#3b4a44', borderRadius: '9999px', height: '1rem', width: '1rem', transition: 'all 0.2s' }}></div>
                    </div>
                  </div>
                </label>
                
                <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
                  <span style={{ fontFamily: '"Inter", sans-serif', fontSize: '0.875rem', color: '#dee1f7', transition: 'color 0.2s' }}>Generate PDF Report</span>
                  <div style={{ position: 'relative' }}>
                    <input type="checkbox" checked={generatePdf} onChange={() => setGeneratePdf(!generatePdf)} style={{ position: 'absolute', width: '1px', height: '1px', padding: 0, margin: '-1px', overflow: 'hidden', clip: 'rect(0, 0, 0, 0)', whiteSpace: 'nowrap', borderWidth: 0 }}/>
                    <div style={{ width: '2.5rem', height: '1.25rem', backgroundColor: generatePdf ? '#00d4aa' : '#2f3445', borderRadius: '9999px', transition: 'all 0.2s', border: '1px solid rgba(59,74,68,0.2)', position: 'relative' }}>
                      <div style={{ position: 'absolute', top: '2px', left: generatePdf ? '1.25rem' : '2px', backgroundColor: generatePdf ? '#00382b' : '#3b4a44', borderRadius: '9999px', height: '1rem', width: '1rem', transition: 'all 0.2s' }}></div>
                    </div>
                  </div>
                </label>
              </div>
            </div>

            {/* CTA Button */}
            <div style={{ marginTop: '2.5rem' }}>
              {errorMsg && (
                <div style={{ marginBottom: '12px', padding: '10px 14px', borderRadius: '8px', backgroundColor: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.4)', color: '#ffb4ab', fontSize: '0.875rem' }}>
                  {errorMsg}
                </div>
              )}
              <button 
                onClick={handleAnalyze} 
                disabled={!smiles || isAnalyzing}
                style={{ width:'100%', padding:'16px', marginTop:'24px', background:'transparent', border:'1px dashed #00d4aa', color:'#00d4aa', fontSize:'16px', fontWeight:'600', borderRadius:'8px', cursor: (!smiles || isAnalyzing) ? 'not-allowed' : 'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:'8px', transition: 'all 0.2s', opacity: (!smiles || isAnalyzing) ? 0.5 : 1 }}
                onMouseOver={(e:any)=>e.currentTarget.style.backgroundColor='rgba(0,212,170,0.1)'}
                onMouseOut={(e:any)=>e.currentTarget.style.backgroundColor='transparent'}
              >
                {isAnalyzing ? (
                  <div style={{ width: '1.25rem', height: '1.25rem', border: '2px solid #0d0d0d', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                ) : (
                  <><span className="material-icons" style={{ fontSize: '20px' }}>analytics</span> Analyze Toxicity</>
                )}
              </button>
            </div>
          </motion.div>
        </aside>
      </div>
      <footer style={{borderTop:'1px solid rgba(255,255,255,0.08)', padding:'16px 32px', display:'flex', justifyContent:'space-between', alignItems:'center', marginTop:'auto'}}>
        <div>
          <span style={{color:'#00d4aa',fontWeight:'700'}}>CardioSense AI</span>
          <span style={{color:'#8892a4',fontSize:'12px',marginLeft:'12px'}}>
            © {new Date().getFullYear()} CardioSense AI. Academic research project. For research use only.
          </span>
        </div>
        <div style={{display:'flex',gap:'24px'}}>
          {['Terms of Service','Privacy Policy','Methodology','Documentation'].map(l=>(
            <span key={l} style={{color:'#8892a4',fontSize:'12px',cursor:'pointer'}}>{l}</span>
          ))}
        </div>
      </footer>
    </div>
    </>
  )
}
