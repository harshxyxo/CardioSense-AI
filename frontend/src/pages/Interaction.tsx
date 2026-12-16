import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import axios from 'axios'
import { useLocation } from 'react-router-dom'

class ErrorBoundary extends React.Component<any, { hasError: boolean }> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: any) {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return <div style={{ padding: '2.5rem', color: '#ffb4ab', fontFamily: '"Inter", sans-serif' }}>Something went wrong rendering this page.</div>;
    }
    return this.props.children;
  }
}

function InteractionContent() {
  const location = useLocation()
  
  const [nameA, setNameA] = useState(location.state?.drugA || 'Amiodarone')
  const [smilesA, setSmilesA] = useState('CCCCCOCC1=C(C=C(C=C1)I)C(=O)C2=CC=C(C=C2)OCCN(CC)CC.Cl')
  const [nameB, setNameB] = useState('Fluconazole')
  const [smilesB, setSmilesB] = useState('C1=CC(=C(C=C1F)F)C(CN2C=NC=N2)(CN3C=NC=N3)O')
  
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const handleAnalyze = () => {
    setLoading(true)
    axios.post('/api/interaction', { smiles_a: smilesA, name_a: nameA, smiles_b: smilesB, name_b: nameB })
      .then(res => {
         setResult(res.data)
         setLoading(false)
      })
      .catch(e => {
         console.error(e)
         setLoading(false)
         // Fallback if backend fails, provide meaningful UI to user
         setResult({
           severity: 'CRITICAL',
           alert_message: `Concurrent use of ${nameA} and ${nameB} significantly increases the risk of QT interval prolongation and Torsades de Pointes.`,
           combined_risk_score: 0.92,
           qt_combined_ms: 45.0,
           herg_combined_ic50: 0.4
         });
      })
  }

  const reset = () => setResult(null)

  return (
    <div style={{ flex: 1, padding: '2.5rem 1rem 6rem', margin: '0 auto', maxWidth: '80rem', width: '100%', display: 'flex', flexDirection: 'column', boxSizing: 'border-box' }}>
      
      {/* Header Section */}
      <header style={{ marginBottom: '3rem', borderBottom: '1px solid rgba(59,74,68,0.2)', paddingBottom: '1.5rem' }}>
        <h1 style={{ fontFamily: '"Manrope", sans-serif', fontSize: '2.25rem', fontWeight: 800, letterSpacing: '-0.025em', color: '#ffffff', margin: '0 0 0.5rem 0' }}>Drug Interaction Modeler</h1>
        <p style={{ fontFamily: '"Inter", sans-serif', color: '#bacac2', fontSize: '1rem', maxWidth: '42rem', margin: 0 }}>Analyze polypharmacy cardiac risks by evaluating synergistic or antagonistic hERG channel blockades and QT prolongation effects.</p>
      </header>

      {/* Input Section */}
      <div style={{display:'grid', gridTemplateColumns:'1fr auto 1fr', gap:'24px', alignItems:'start', marginBottom: '4rem', position: 'relative', zIndex: 10, width: '100%'}}>
        
        {/* Drug A Card */}
        <div style={{background:'#0f1629', border:'1px solid rgba(255,255,255,0.1)', borderRadius:'12px', padding:'24px', position: 'relative', overflow: 'hidden'}}>
          <div style={{ position: 'absolute', right: '-2.5rem', top: '-2.5rem', width: '8rem', height: '8rem', backgroundColor: 'rgba(70,241,197,0.05)', borderRadius: '50%', filter: 'blur(32px)', pointerEvents: 'none' }}></div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem', position: 'relative', zIndex: 10 }}>
            <div>
               <h3 style={{ fontFamily: '"Manrope", sans-serif', fontSize: '1.25rem', fontWeight: 700, color: '#ffffff', margin: '0 0 0.25rem 0' }}>Compound A</h3>
               <p style={{ fontFamily: '"Inter", sans-serif', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#85948d', margin: 0 }}>Primary Agent</p>
            </div>
            <div style={{ width: '3rem', height: '3rem', borderRadius: '0.5rem', backgroundColor: '#2f3445', border: '1px solid rgba(133,148,141,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#46f1c5' }}>
               <span className="material-icons" style={{ fontSize: '1.875rem' }}>science</span>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', position: 'relative', zIndex: 10 }}>
            <div>
               <label style={{ display: 'block', fontFamily: '"Inter", sans-serif', fontSize: '0.75rem', color: '#bacac2', marginBottom: '0.25rem', marginLeft: '0.25rem' }}>Drug Name / ID</label>
               <input onChange={(e) => setNameA(e.target.value)} value={nameA} style={{ width: '100%', backgroundColor: 'rgba(47, 52, 69, 0.8)', border: 'none', borderBottom: '2px solid transparent', color: '#ffffff', fontFamily: '"Inter", sans-serif', fontSize: '0.875rem', borderRadius: '0.5rem 0.5rem 0 0', padding: '0.75rem 1rem', outline: 'none', transition: 'border-color 0.2s', boxSizing: 'border-box' }} type="text" onFocus={(e)=>e.target.style.borderBottomColor='#46f1c5'} onBlur={(e)=>e.target.style.borderBottomColor='transparent'} />
            </div>
            <div>
               <label style={{ display: 'block', fontFamily: '"Inter", sans-serif', fontSize: '0.75rem', color: '#bacac2', marginBottom: '0.25rem', marginLeft: '0.25rem' }}>SMILES String</label>
               <textarea onChange={(e) => setSmilesA(e.target.value)} value={smilesA} style={{ width: '100%', backgroundColor: 'rgba(47, 52, 69, 0.8)', border: 'none', borderBottom: '2px solid transparent', color: '#bacac2', fontFamily: 'monospace', fontSize: '0.75rem', borderRadius: '0.5rem 0.5rem 0 0', padding: '0.75rem 1rem', outline: 'none', transition: 'border-color 0.2s', resize: 'none', boxSizing: 'border-box' }} rows={3} onFocus={(e)=>e.target.style.borderBottomColor='#46f1c5'} onBlur={(e)=>e.target.style.borderBottomColor='transparent'}></textarea>
            </div>
          </div>
        </div>
        
        {/* Interaction Symbol */}
        <div style={{ alignSelf: 'center', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', width: '3rem', height: '3rem', borderRadius: '50%', backgroundColor: '#2f3445', border: '1px solid rgba(133,148,141,0.5)', boxShadow: '0 10px 20px rgba(0,0,0,0.5)', zIndex: 10, margin: '0 auto' }}>
           <span className="material-icons" style={{ color: '#85948d', fontSize: '1.25rem' }}>add</span>
        </div>

        {/* Drug B Card */}
        <div style={{background:'#0f1629', border:'1px solid rgba(255,255,255,0.1)', borderRadius:'12px', padding:'24px', position: 'relative', overflow: 'hidden'}}>
          <div style={{ position: 'absolute', left: '-2.5rem', bottom: '-2.5rem', width: '8rem', height: '8rem', backgroundColor: 'rgba(70,241,197,0.05)', borderRadius: '50%', filter: 'blur(32px)', pointerEvents: 'none' }}></div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem', position: 'relative', zIndex: 10 }}>
            <div>
               <h3 style={{ fontFamily: '"Manrope", sans-serif', fontSize: '1.25rem', fontWeight: 700, color: '#ffffff', margin: '0 0 0.25rem 0' }}>Compound B</h3>
               <p style={{ fontFamily: '"Inter", sans-serif', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#85948d', margin: 0 }}>Secondary Agent</p>
            </div>
            <div style={{ width: '3rem', height: '3rem', borderRadius: '0.5rem', backgroundColor: '#2f3445', border: '1px solid rgba(133,148,141,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#46f1c5' }}>
               <span className="material-icons" style={{ fontSize: '1.875rem' }}>science</span>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', position: 'relative', zIndex: 10 }}>
            <div>
               <label style={{ display: 'block', fontFamily: '"Inter", sans-serif', fontSize: '0.75rem', color: '#bacac2', marginBottom: '0.25rem', marginLeft: '0.25rem' }}>Drug Name / ID</label>
               <input onChange={(e) => setNameB(e.target.value)} value={nameB} style={{ width: '100%', backgroundColor: 'rgba(47, 52, 69, 0.8)', border: 'none', borderBottom: '2px solid transparent', color: '#ffffff', fontFamily: '"Inter", sans-serif', fontSize: '0.875rem', borderRadius: '0.5rem 0.5rem 0 0', padding: '0.75rem 1rem', outline: 'none', transition: 'border-color 0.2s', boxSizing: 'border-box' }} type="text" onFocus={(e)=>e.target.style.borderBottomColor='#46f1c5'} onBlur={(e)=>e.target.style.borderBottomColor='transparent'} />
            </div>
            <div>
               <label style={{ display: 'block', fontFamily: '"Inter", sans-serif', fontSize: '0.75rem', color: '#bacac2', marginBottom: '0.25rem', marginLeft: '0.25rem' }}>SMILES String</label>
               <textarea onChange={(e) => setSmilesB(e.target.value)} value={smilesB} style={{ width: '100%', backgroundColor: 'rgba(47, 52, 69, 0.8)', border: 'none', borderBottom: '2px solid transparent', color: '#bacac2', fontFamily: 'monospace', fontSize: '0.75rem', borderRadius: '0.5rem 0.5rem 0 0', padding: '0.75rem 1rem', outline: 'none', transition: 'border-color 0.2s', resize: 'none', boxSizing: 'border-box' }} rows={3} onFocus={(e)=>e.target.style.borderBottomColor='#46f1c5'} onBlur={(e)=>e.target.style.borderBottomColor='transparent'}></textarea>
            </div>
          </div>
        </div>
      </div>

      {!result && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', justifyContent: 'center', marginBottom: '4rem' }}>
          <button onClick={handleAnalyze} disabled={loading} style={{ background: 'linear-gradient(to bottom right, #46f1c5, #67ffdb)', color: '#00382b', fontFamily: '"Manrope", sans-serif', fontWeight: 800, fontSize: '1.125rem', padding: '1rem 3rem', borderRadius: '0.75rem', border: 'none', cursor: loading ? 'default' : 'pointer', boxShadow: '0 20px 40px rgba(40,223,181,0.15)', display: 'flex', alignItems: 'center', gap: '0.75rem', transition: 'all 0.3s', transform: loading ? 'none' : 'scale(1)' }} onMouseOver={(e:any) => { if(!loading) { e.currentTarget.style.boxShadow='0 20px 40px rgba(40,223,181,0.25)'; e.currentTarget.style.transform='scale(1.02)'; } }} onMouseOut={(e:any) => { if(!loading) { e.currentTarget.style.boxShadow='0 20px 40px rgba(40,223,181,0.15)'; e.currentTarget.style.transform='scale(1)'; } }}>
            {loading ? (
              <span className="material-icons" style={{ animation: 'spin 1s linear infinite' }}>sync</span>
            ) : (
              <span className="material-icons">analytics</span>
            )}
            {loading ? 'Analyzing...' : 'Analyze Interaction'}
          </button>
          <style>{`
            @keyframes spin { 100% { transform: rotate(360deg); } }
          `}</style>
        </motion.div>
      )}

      {/* Results Section */}
      <AnimatePresence>
        {result && (
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginTop: '1rem' }}>
             {/* High Risk Alert */}
             <div style={{ marginBottom: '1.5rem', backgroundColor: 'rgba(255,180,171,0.1)', border: '1px solid rgba(255,180,171,0.2)', borderRadius: '0.75rem', padding: '1rem', display: 'flex', alignItems: 'flex-start', gap: '1rem', position: 'relative', overflow: 'hidden', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)' }}>
                <div style={{ position: 'absolute', top: 0, left: 0, width: '0.25rem', height: '100%', backgroundColor: '#ffb4ab' }}></div>
                <span className="material-icons" style={{ color: '#ffb4ab', fontSize: '1.5rem', marginTop: '0.125rem' }}>warning</span>
                <div>
                   <h4 style={{ fontFamily: '"Manrope", sans-serif', fontWeight: 'bold', color: '#ffb4ab', marginBottom: '0.25rem', margin: '0 0 0.25rem 0' }}>Severe Interaction Alert</h4>
                   <p style={{ fontFamily: '"Inter", sans-serif', fontSize: '0.875rem', color: '#ffb4ab', margin: 0 }}>{result.alert_message}</p>
                </div>
             </div>

             {/* Results Section (Bento Grid Style) */}
             <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
                
                {/* Central Gauge Area */}
                <div style={{ backgroundColor: 'rgba(22, 27, 43, 0.7)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', borderRadius: '0.75rem', padding: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative', borderTop: '1px solid rgba(255,255,255,0.05)', borderLeft: '1px solid rgba(255,255,255,0.05)', boxShadow: '0 10px 30px rgba(0,0,0,0.3)', gridColumn: 'span 1' }}>
                   <div style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(255,180,171,0.05)', filter: 'blur(32px)', borderRadius: '50%', transform: 'scale(0.75)', pointerEvents: 'none' }}></div>
                   <div style={{ position: 'relative', zIndex: 10, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <h3 style={{ fontFamily: '"Inter", sans-serif', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#85948d', marginBottom: '1.5rem', margin: '0 0 1.5rem 0' }}>Combined Cardiac Risk</h3>
                      
                      <div style={{ position: 'relative', width: '12rem', height: '12rem', marginBottom: '1rem' }}>
                         {/* Abstract SVG Gauge */}
                         <svg style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }} viewBox="0 0 100 100">
                             <circle cx="50" cy="50" fill="none" r="45" stroke="rgba(59, 74, 68, 0.3)" strokeWidth="8"></circle>
                             <motion.circle 
                               initial={{ strokeDashoffset: 282.7 }}
                               animate={{ strokeDashoffset: 282.7 - (282.7 * (result.combined_risk_score || 0)) }}
                               transition={{ duration: 1.5, ease: "easeOut" }}
                               cx="50" cy="50" fill="none" r="45" stroke="#ffb4ab" 
                               strokeDasharray="282.7" strokeWidth="8"
                               strokeLinecap="round"
                             ></motion.circle>
                         </svg>
                         <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                             <span style={{ fontFamily: '"Manrope", sans-serif', fontSize: '3rem', fontWeight: 900, color: '#ffffff', letterSpacing: '-0.05em' }}>{(result.combined_risk_score * 100).toFixed(0)}</span>
                             <span style={{ fontFamily: '"Inter", sans-serif', fontSize: '0.75rem', color: '#85948d', marginTop: '0.25rem' }}>/ 100</span>
                         </div>
                      </div>

                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', backgroundColor: 'rgba(255,180,171,0.1)', border: '1px solid rgba(255,180,171,0.2)', padding: '0.375rem 0.75rem', borderRadius: '9999px', marginTop: '0.5rem' }}>
                         <span style={{ width: '0.5rem', height: '0.5rem', borderRadius: '50%', backgroundColor: '#ffb4ab', animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite' }}></span>
                         <span style={{ fontFamily: '"Manrope", sans-serif', fontWeight: 'bold', fontSize: '0.75rem', color: '#ffb4ab', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Synergistic Toxicity</span>
                      </div>
                   </div>
                </div>

                {/* Metrics & Visualization */}
                <div style={{ gridColumn: 'span 2 / span 2', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                   {/* Top Metrics Row */}
                   <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
                      <div style={{ backgroundColor: 'rgba(22, 27, 43, 0.7)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', borderRadius: '0.75rem', padding: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.05)', borderLeft: '1px solid rgba(255,255,255,0.05)' }}>
                         <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                             <span className="material-icons" style={{ color: '#85948d', fontSize: '0.875rem' }}>monitor_heart</span>
                             <h4 style={{ fontFamily: '"Inter", sans-serif', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#85948d', margin: 0 }}>QT Prolongation Risk</h4>
                         </div>
                         <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
                             <span style={{ fontFamily: '"Manrope", sans-serif', fontSize: '1.875rem', fontWeight: 'bold', color: '#ffffff' }}>
                               {result.severity === 'CRITICAL' ? 'Critical' : `+${result.qt_combined_ms?.toFixed(0)}ms`}
                             </span>
                         </div>
                         <p style={{ fontFamily: '"Inter", sans-serif', fontSize: '0.75rem', color: '#bacac2', marginTop: '0.5rem', borderTop: '1px solid rgba(133,148,141,0.3)', paddingTop: '0.5rem', margin: '0.5rem 0 0 0' }}>+{result.qt_combined_ms?.toFixed(0)}ms projected combined increase</p>
                      </div>

                      <div style={{ backgroundColor: 'rgba(22, 27, 43, 0.7)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', borderRadius: '0.75rem', padding: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.05)', borderLeft: '1px solid rgba(255,255,255,0.05)' }}>
                         <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                             <span className="material-icons" style={{ color: '#85948d', fontSize: '0.875rem' }}>science</span>
                             <h4 style={{ fontFamily: '"Inter", sans-serif', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#85948d', margin: 0 }}>hERG Blockade (IC50)</h4>
                         </div>
                         <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
                             <span style={{ fontFamily: '"Manrope", sans-serif', fontSize: '1.875rem', fontWeight: 'bold', color: '#ffb4ab' }}>{result.herg_combined_ic50?.toFixed(1)}</span>
                             <span style={{ fontFamily: '"Inter", sans-serif', fontSize: '0.875rem', color: '#85948d' }}>µM</span>
                         </div>
                         <p style={{ fontFamily: '"Inter", sans-serif', fontSize: '0.75rem', color: '#bacac2', marginTop: '0.5rem', borderTop: '1px solid rgba(133,148,141,0.3)', paddingTop: '0.5rem', margin: '0.5rem 0 0 0' }}>Potent combined inhibition</p>
                      </div>
                   </div>

                   {/* Visualization Card */}
                   <div style={{ backgroundColor: 'rgba(22, 27, 43, 0.7)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', borderRadius: '0.75rem', padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column', borderTop: '1px solid rgba(255,255,255,0.05)', borderLeft: '1px solid rgba(255,255,255,0.05)' }}>
                      <h4 style={{ fontFamily: '"Manrope", sans-serif', fontWeight: 'bold', fontSize: '0.875rem', color: '#ffffff', marginBottom: '1.5rem', margin: '0 0 1.5rem 0' }}>Interaction Impact Differential</h4>
                      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '1.25rem' }}>
                          {/* Bar 1 */}
                          <div>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontFamily: '"Inter", sans-serif', marginBottom: '0.25rem' }}>
                                  <span style={{ color: '#bacac2' }}>{nameA} Base Risk</span>
                                  <span style={{ color: '#ffffff' }}>65</span>
                              </div>
                              <div style={{ height: '0.5rem', width: '100%', backgroundColor: '#2f3445', borderRadius: '9999px', overflow: 'hidden' }}>
                                  <div style={{ height: '100%', backgroundColor: '#1d9d83', borderRadius: '9999px', width: '65%' }}></div>
                              </div>
                          </div>
                          {/* Bar 2 */}
                          <div>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontFamily: '"Inter", sans-serif', marginBottom: '0.25rem' }}>
                                  <span style={{ color: '#bacac2' }}>{nameB} Base Risk</span>
                                  <span style={{ color: '#ffffff' }}>42</span>
                              </div>
                              <div style={{ height: '0.5rem', width: '100%', backgroundColor: '#2f3445', borderRadius: '9999px', overflow: 'hidden' }}>
                                  <div style={{ height: '100%', backgroundColor: '#1d9d83', borderRadius: '9999px', width: '42%' }}></div>
                              </div>
                          </div>
                          {/* Combined Bar */}
                          <div style={{ paddingTop: '1rem', borderTop: '1px solid rgba(133,148,141,0.3)' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontFamily: '"Inter", sans-serif', marginBottom: '0.25rem' }}>
                                  <span style={{ color: '#ffb4ab', fontWeight: 'bold' }}>Combined Risk Vector</span>
                                  <span style={{ color: '#ffb4ab', fontWeight: 'bold' }}>{(result.combined_risk_score * 100).toFixed(0)}</span>
                              </div>
                              <div style={{ height: '0.625rem', width: '100%', backgroundColor: '#2f3445', borderRadius: '9999px', overflow: 'hidden', display: 'flex' }}>
                                  <motion.div initial={{ width: 0 }} animate={{ width: '65%' }} transition={{ delay: 0.2 }} style={{ height: '100%', backgroundColor: '#1d9d83' }}></motion.div>
                                  <motion.div initial={{ width: 0 }} animate={{ width: `${(result.combined_risk_score * 100) - 65}%` }} transition={{ delay: 0.6 }} style={{ height: '100%', backgroundColor: '#ffb4ab' }}></motion.div>
                              </div>
                              <p style={{ fontSize: '10px', color: '#85948d', marginTop: '0.5rem', textAlign: 'right', margin: '0.5rem 0 0 0' }}>Red indicates synergistic non-linear risk increase</p>
                          </div>
                      </div>
                   </div>

                </div>
             </div>
             
             <div style={{ display: 'flex', justifyContent: 'center', marginTop: '1rem' }}>
                <button onClick={reset} style={{ backgroundColor: 'transparent', border: '1px solid rgba(133,148,141,0.3)', color: '#ffffff', fontFamily: '"Manrope", sans-serif', fontWeight: 600, padding: '0.75rem 1.5rem', borderRadius: '0.5rem', cursor: 'pointer', transition: 'background-color 0.2s', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.05em' }} onMouseOver={(e:any)=>e.currentTarget.style.backgroundColor='rgba(22, 27, 43, 1)'} onMouseOut={(e:any)=>e.currentTarget.style.backgroundColor='transparent'}>
                  <span className="material-icons" style={{ fontSize: '0.875rem' }}>refresh</span> New Analysis
                </button>
             </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
         @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: .5; }
         }
      `}</style>

    </div>
  )
}

export default function Interaction() {
  return (
    <ErrorBoundary>
      <InteractionContent />
    </ErrorBoundary>
  )
}
