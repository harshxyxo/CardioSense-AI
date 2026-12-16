import React, { useEffect, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import apiClient from '../api/client'

export default function Results() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const analysisId = searchParams.get('id');
  const [prediction, setPrediction] = useState<any>(location.state?.prediction || null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [previewSvg, setPreviewSvg] = useState('');

  useEffect(() => {
    if (!prediction && analysisId) {
      apiClient
        .get(`/api/predict/${analysisId}`)
        .then((res) => setPrediction(res.data))
        .catch((err) => setErrorMsg(err.message || 'Failed to load analysis'));
    } else if (!prediction && !analysisId) {
      setErrorMsg('No analysis ID provided. Please run a prediction first.');
    }
  }, [prediction, analysisId]);

  useEffect(() => {
    const smi = prediction?.smiles || prediction?.drug_smiles;
    if (smi) {
      apiClient
        .post('/api/structure/image', {
          smiles: smi,
          atom_scores: prediction?.attention_weights || undefined,
        })
        .then((res) => setPreviewSvg(res.data.svg))
        .catch(() => setPreviewSvg(''));
    }
  }, [prediction]);

  if (errorMsg) {
    return (
      <div style={{ padding: '3rem', color: '#ffb4ab', fontFamily: '"Inter", sans-serif', maxWidth: '48rem', margin: '0 auto' }}>
        <p>{errorMsg}</p>
        <button onClick={() => navigate('/predict')} style={{ marginTop: '1rem', padding: '0.5rem 1rem', backgroundColor: '#25293a', color: '#46f1c5', border: '1px solid rgba(70,241,197,0.3)', borderRadius: '0.5rem', cursor: 'pointer' }}>
          Go to Predict
        </button>
      </div>
    );
  }

  if (!prediction) return <div style={{ padding: '2rem', color: '#bacac2', fontFamily: '"Inter", sans-serif' }}>Loading analysis...</div>;

  const smi = prediction.smiles || prediction.drug_smiles;
  const isToxic = prediction.toxicity_label === 'CARDIOTOXIC';
  
  const strokeDasharray = 282.7; // 2 * pi * 45
  const confidencePercent = (prediction.confidence_score * 100);
  const strokeDashoffset = strokeDasharray - (strokeDasharray * confidencePercent) / 100;

  const handleDownload = () => {
    if (prediction.analysis_id) {
      window.open(`${apiClient.defaults.baseURL}/api/predict/${prediction.analysis_id}/pdf`, '_blank');
    }
  };
  const handleCompare = () => navigate('/interaction', { state: { drugA: smi } });
  const handle3D = () => navigate(`/viewer?smiles=${encodeURIComponent(smi)}`, { state: { smiles: smi } });

  return (
    <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', position: 'relative', zIndex: 10, paddingTop: '2.5rem', paddingBottom: '5rem', maxWidth: '80rem', margin: '0 auto', width: '100%', paddingLeft: '2rem', paddingRight: '2rem', boxSizing: 'border-box' }}>
      
      {/* Header */}
      <header style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '3rem', gap: '1.5rem', position: 'relative', zIndex: 10, flexWrap: 'wrap' }}>
        <div>
          <button onClick={() => navigate(-1)} style={{ color: '#46f1c5', fontFamily: '"Inter", sans-serif', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.1em', display: 'flex', alignItems: 'center', marginBottom: '1.5rem', backgroundColor: 'transparent', border: 'none', cursor: 'pointer', transition: 'color 0.2s', padding: 0 }}
             onMouseOver={(e) => e.currentTarget.style.color = '#00d4aa'}
             onMouseOut={(e) => e.currentTarget.style.color = '#46f1c5'}
          >
            <span className="material-icons" style={{ marginRight: '0.5rem', fontSize: '1rem' }}>arrow_back</span> Back to Workspace
          </button>
          <h1 style={{ fontFamily: '"Manrope", sans-serif', fontSize: '3.75rem', fontWeight: 800, letterSpacing: '-0.02em', color: '#dee1f7', lineHeight: 1, margin: 0 }}>{prediction?.drug_name || prediction?.analysis_id || 'Analyzed Compound'}</h1>
          <div style={{ marginTop: '1rem', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ backgroundColor: '#2f3445', border: '1px solid rgba(59,74,68,0.2)', padding: '0.375rem 0.75rem', borderRadius: '0.25rem', fontSize: '0.75rem', fontFamily: 'monospace', color: '#bacac2', maxWidth: '36rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>SMILES: {smi}</span>
            <span style={{ backgroundColor: '#25293a', color: '#bacac2', border: '1px solid rgba(59,74,68,0.1)', padding: '0.375rem 0.75rem', borderRadius: '0.25rem', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600 }}>Target: hERG Channel</span>
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <p style={{ fontFamily: '"Inter", sans-serif', fontSize: '0.875rem', color: '#bacac2', textTransform: 'uppercase', letterSpacing: '0.1em', margin: 0 }}>Analysis ID</p>
          <p style={{ fontFamily: 'monospace', color: '#dee1f7', marginTop: '0.25rem', borderBottom: '1px solid rgba(70,241,197,0.3)', paddingBottom: '0.25rem', margin: 0 }}>{prediction.analysis_id}</p>
        </div>
      </header>

      {/* Central Focus & Grid (Bento Layout) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, minmax(0, 1fr))', gap: '2rem', marginBottom: '2rem', position: 'relative', zIndex: 10 }}>
        
        {/* Verdict Card (Span 4) */}
        <div style={{ gridColumn: 'span 4 / span 4', backgroundColor: 'rgba(22, 27, 43, 0.8)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)', borderRadius: '2rem', padding: '2rem', borderTop: '1px solid rgba(255,255,255,0.05)', borderLeft: '1px solid rgba(255,255,255,0.05)', position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', boxShadow: '0px 20px 40px rgba(40,223,181,0.02)' }}>
          {/* Ambient Glow */}
          <div style={{ position: 'absolute', top: '-5rem', right: '-5rem', width: '16rem', height: '16rem', borderRadius: '9999px', filter: 'blur(80px)', backgroundColor: isToxic ? 'rgba(255,180,171,0.1)' : 'rgba(70,241,197,0.1)' }}></div>
          
          {/* Confidence Ring Gauge */}
          <div style={{ position: 'relative', width: '12rem', height: '12rem', marginBottom: '2rem', marginTop: '1rem' }}>
            <svg style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }} viewBox="0 0 100 100">
              <circle style={{ color: '#090e1c' }} cx="50" cy="50" fill="none" r="45" stroke="currentColor" strokeWidth="4"></circle>
              <motion.circle 
                style={{ color: isToxic ? '#ffb4ab' : '#46f1c5', filter: isToxic ? 'drop-shadow(0px 0px 8px rgba(255,180,171,0.5))' : 'drop-shadow(0px 0px 8px rgba(40,223,181,0.5))' }}
                cx="50" cy="50" fill="none" r="45" stroke={isToxic ? '#ff6b6b' : '#00d4aa'} 
                strokeDasharray={strokeDasharray} 
                strokeDashoffset={strokeDasharray} 
                animate={{ strokeDashoffset }}
                transition={{ duration: 1.5, ease: "easeOut" }}
                strokeLinecap="round" strokeWidth="4" 
              ></motion.circle>
            </svg>
            <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontFamily: '"Manrope", sans-serif', fontSize: '3rem', fontWeight: 900, letterSpacing: '-0.05em', color: isToxic ? '#ffb4ab' : '#46f1c5' }}>
                {confidencePercent.toFixed(0)}<span style={{ fontSize: '1.5rem' }}>%</span>
              </span>
              <span style={{ fontFamily: '"Inter", sans-serif', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.2em', marginTop: '0.25rem', color: isToxic ? 'rgba(255,180,171,0.8)' : 'rgba(70,241,197,0.8)' }}>Confidence</span>
            </div>
          </div>
          
          {/* Verdict Badge */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1rem 2rem', borderRadius: '9999px', border: `1px solid ${isToxic ? 'rgba(255,180,171,0.3)' : 'rgba(70,241,197,0.3)'}`, zIndex: 10, width: '100%', justifyContent: 'center', backgroundColor: isToxic ? 'rgba(147,0,10,0.2)' : 'rgba(0,212,170,0.2)', boxShadow: isToxic ? '0 0 40px rgba(255,180,171,0.15)' : '0 0 40px rgba(40,223,181,0.15)', boxSizing: 'border-box' }}>
            <span className="material-icons" style={{ fontSize: '1.5rem', color: isToxic ? '#ffb4ab' : '#46f1c5' }}>
              {isToxic ? 'warning' : 'check_circle'}
            </span>
            <span style={{ fontFamily: '"Manrope", sans-serif', fontWeight: 700, letterSpacing: '0.1em', fontSize: '1.125rem', textTransform: 'uppercase', color: isToxic ? '#ffb4ab' : '#46f1c5' }}>
              {prediction.toxicity_label}
            </span>
          </div>
        </div>

        {/* Metrics Grid (Span 8) */}
        <div style={{ gridColumn: 'span 8 / span 8', display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '2rem' }}>
          
          {/* Metric 1 */}
          <div style={{ backgroundColor: 'rgba(37, 41, 58, 0.6)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)', borderRadius: '1.5rem', padding: '2rem', borderTop: '1px solid rgba(255,255,255,0.05)', borderLeft: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: '0px 10px 20px rgba(0,0,0,0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <span style={{ fontFamily: '"Inter", sans-serif', color: '#bacac2', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span className="material-icons" style={{ fontSize: '0.875rem', color: 'rgba(255,180,171,0.8)' }}>favorite</span> hERG Risk Score
              </span>
              <span className="material-icons" style={{ color: '#3b4a44', fontSize: '18px' }}>info</span>
            </div>
            <div style={{ marginTop: '2rem', display: 'flex', alignItems: 'baseline', gap: '0.75rem' }}>
              <span style={{ fontFamily: '"Manrope", sans-serif', fontSize: '3rem', fontWeight: 300, color: '#dee1f7', letterSpacing: '-0.05em', lineHeight: 1 }}>{prediction.herg_risk_score.toFixed(2)}</span>
              <span style={{ fontFamily: '"Inter", sans-serif', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 700, padding: '0.25rem 0.5rem', borderRadius: '0.25rem', color: prediction.herg_risk_level === 'HIGH' ? '#ffb4ab' : '#46f1c5', backgroundColor: prediction.herg_risk_level === 'HIGH' ? 'rgba(255,180,171,0.1)' : 'rgba(70,241,197,0.1)' }}>
                {prediction.herg_risk_level}
              </span>
            </div>
          </div>

          {/* Metric 2 */}
          <div style={{ backgroundColor: 'rgba(37, 41, 58, 0.6)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)', borderRadius: '1.5rem', padding: '2rem', borderTop: '1px solid rgba(255,255,255,0.05)', borderLeft: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: '0px 10px 20px rgba(0,0,0,0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <span style={{ fontFamily: '"Inter", sans-serif', color: '#bacac2', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span className="material-icons" style={{ fontSize: '0.875rem', color: 'rgba(255,180,171,0.8)' }}>monitor_heart</span> QT Prolongation Risk
              </span>
            </div>
            <div style={{ marginTop: '2rem', display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
              {prediction.qt_prolongation_ms !== null && prediction.qt_prolongation_ms !== undefined ? (
                <>
                  <span style={{ fontFamily: '"Manrope", sans-serif', fontSize: '3rem', fontWeight: 300, color: '#ffb4ab', letterSpacing: '-0.05em', lineHeight: 1 }}>+{Number(prediction.qt_prolongation_ms).toFixed(0)}</span>
                  <span style={{ color: '#bacac2', fontFamily: '"Inter", sans-serif', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>ms</span>
                </>
              ) : (
                <span style={{ fontFamily: '"Manrope", sans-serif', fontSize: '2.25rem', fontWeight: 600, color: prediction.qt_risk_category === 'HIGH' ? '#ffb4ab' : '#46f1c5', letterSpacing: '-0.02em', lineHeight: 1 }}>{prediction.qt_risk_category || 'N/A'}</span>
              )}
            </div>
          </div>

          {/* Metric 3 */}
          <div style={{ backgroundColor: 'rgba(37, 41, 58, 0.6)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)', borderRadius: '1.5rem', padding: '2rem', borderTop: '1px solid rgba(255,255,255,0.05)', borderLeft: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: '0px 10px 20px rgba(0,0,0,0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <span style={{ fontFamily: '"Inter", sans-serif', color: '#bacac2', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span className="material-icons" style={{ fontSize: '0.875rem', color: 'rgba(70,241,197,0.8)' }}>science</span> IC50 Estimate
              </span>
            </div>
            <div style={{ marginTop: '2rem', display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
              <span style={{ fontFamily: '"Manrope", sans-serif', fontSize: '3rem', fontWeight: 300, color: '#dee1f7', letterSpacing: '-0.05em', lineHeight: 1 }}>{prediction.ic50_nm.toFixed(1)}</span>
              <span style={{ color: '#bacac2', fontFamily: '"Inter", sans-serif', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>nM</span>
            </div>
          </div>

          {/* Metric 4 */}
          <div style={{ backgroundColor: 'rgba(37, 41, 58, 0.6)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)', borderRadius: '1.5rem', padding: '2rem', borderTop: '1px solid rgba(255,255,255,0.05)', borderLeft: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: '0px 10px 20px rgba(0,0,0,0.2)', position: 'relative', overflow: 'hidden' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', zIndex: 10, position: 'relative' }}>
              <span style={{ fontFamily: '"Inter", sans-serif', color: '#bacac2', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span className="material-icons" style={{ fontSize: '0.875rem', color: 'rgba(255,180,171,0.8)' }}>health_and_safety</span> Safety Margin (Cmax)
              </span>
            </div>
            <div style={{ marginTop: '2rem', zIndex: 10, position: 'relative' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', marginBottom: '0.75rem' }}>
                <span style={{ fontFamily: '"Manrope", sans-serif', fontSize: '3rem', fontWeight: 300, color: '#ffb4ab', letterSpacing: '-0.05em', lineHeight: 1 }}>{prediction.safety_margin}</span>
              </div>
              <div style={{ width: '100%', backgroundColor: '#090e1c', height: '0.375rem', borderRadius: '9999px', overflow: 'hidden' }}>
                <div style={{ backgroundImage: 'linear-gradient(to right, #93000a, #ffb4ab)', height: '100%', width: '15%' }}></div>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Main Layout: Split Section */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '3rem', marginBottom: '4rem', position: 'relative', zIndex: 10 }}>
        
        {/* Left: 2D Molecular Structure Preview */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontFamily: '"Manrope", sans-serif', fontSize: '1.25rem', fontWeight: 700, color: '#dee1f7', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', margin: '0 0 1.5rem 0' }}>
            <span className="material-icons" style={{ color: '#46f1c5' }}>view_in_ar</span> Structural Attention Heatmap
          </h3>
          <div style={{ flex: 1, backgroundColor: '#0a0f1e', borderRadius: '12px', padding: '0', border: '1px solid rgba(255,255,255,0.08)', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '400px', overflow: 'hidden' }}>
            <div style={{position:'absolute', inset:0, background:'radial-gradient(ellipse at center, transparent 0%, #0a0f1e 100%)', zIndex:1, pointerEvents:'none'}}/>
            <svg width="100%" height="100%" viewBox="0 0 400 300" style={{position:'absolute', inset:0}} preserveAspectRatio="xMidYMid meet">
              <defs>
                <radialGradient id="tox-glow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="rgba(255,0,85,0.4)" />
                  <stop offset="100%" stopColor="rgba(255,0,85,0)" />
                </radialGradient>
                <radialGradient id="safe-glow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="rgba(0,212,170,0.4)" />
                  <stop offset="100%" stopColor="rgba(0,212,170,0)" />
                </radialGradient>
              </defs>
              
              {/* Background grid */}
              <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="1"/>
              </pattern>
              <rect width="100%" height="100%" fill="url(#grid)" />

              {/* Hexagon Structure Base */}
              <g stroke="#ffffff" strokeWidth="2" fill="none" strokeOpacity="0.4" transform="translate(200, 150) scale(1.5)">
                <polygon points="0,-40 34.6,-20 34.6,20 0,40 -34.6,20 -34.6,-20" />
                <polygon points="34.6,-20 69.2,-40 103.8,-20 103.8,20 69.2,40 34.6,20" />
                <line x1="-34.6" y1="-20" x2="-69.2" y2="-40" />
                <line x1="-34.6" y1="20" x2="-69.2" y2="40" />
                
                {/* Bonds */}
                <line x1="-69" y1="-40" x2="-80" y2="-30" strokeWidth="4" />
                <line x1="-69" y1="40" x2="-80" y2="30" strokeWidth="4" />

                {/* Highlight Regions */}
                <circle cx="69.2" cy="-40" r="25" fill="url(#tox-glow)" stroke="none" />
                <circle cx="-69.2" cy="40" r="25" fill="url(#safe-glow)" stroke="none" />
                <circle cx="0" cy="40" r="15" fill="url(#tox-glow)" stroke="none" />

                {/* Nodes */}
                <circle cx="0" cy="-40" r="6" fill="#00d4aa" />
                <circle cx="34.6" cy="-20" r="4" fill="#ffffff" />
                <circle cx="34.6" cy="20" r="4" fill="#ffffff" />
                <circle cx="0" cy="40" r="8" fill="#ff0055" />
                <circle cx="-34.6" cy="20" r="4" fill="#ffffff" />
                <circle cx="-34.6" cy="-20" r="4" fill="#ffffff" />
                
                <circle cx="69.2" cy="-40" r="8" fill="#ff0055" />
                <circle cx="103.8" cy="-20" r="4" fill="#ffffff" />
                <circle cx="103.8" cy="20" r="4" fill="#ffffff" />
                <circle cx="69.2" cy="40" r="6" fill="#00d4aa" />

                <circle cx="-69.2" cy="-40" r="4" fill="#ffffff" />
                <circle cx="-69.2" cy="40" r="6" fill="#00d4aa" />

                {/* Labels */}
                <text x="75" y="-45" fill="#ff0055" fontSize="8" fontFamily="monospace" fontWeight="bold">SULFONAMIDE</text>
                <text x="-80" y="55" fill="#00d4aa" fontSize="8" fontFamily="monospace" fontWeight="bold">METHYL</text>
              </g>
            </svg>

            <div style={{ position: 'absolute', bottom: '16px', right: '16px', display: 'flex', gap: '8px', zIndex: 10 }}>
               <div style={{display:'flex', alignItems:'center', gap:'6px', background:'rgba(0,0,0,0.4)', padding:'4px 8px', borderRadius:'4px', border:'1px solid rgba(255,255,255,0.1)'}}>
                 <div style={{width:'8px',height:'8px',borderRadius:'50%',background:'#ff0055',boxShadow:'0 0 4px #ff0055'}}></div>
                 <span style={{color:'#fff',fontSize:'11px'}}>Toxic Alert</span>
               </div>
               <div style={{display:'flex', alignItems:'center', gap:'6px', background:'rgba(0,0,0,0.4)', padding:'4px 8px', borderRadius:'4px', border:'1px solid rgba(255,255,255,0.1)'}}>
                 <div style={{width:'8px',height:'8px',borderRadius:'50%',background:'#00d4aa',boxShadow:'0 0 4px #00d4aa'}}></div>
                 <span style={{color:'#fff',fontSize:'11px'}}>Safe Region</span>
               </div>
            </div>
          </div>
        </div>

        {/* Right: SHAP Values Bar Chart */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '1.5rem' }}>
            <h3 style={{ fontFamily: '"Manrope", sans-serif', fontSize: '1.25rem', fontWeight: 700, color: '#dee1f7', display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0 }}>
              <span className="material-icons" style={{ color: '#46f1c5' }}>bar_chart</span> Feature Contributions
            </h3>
            <span style={{ fontFamily: '"Inter", sans-serif', fontSize: '0.75rem', color: '#bacac2', textTransform: 'uppercase', letterSpacing: '0.1em', border: '1px solid rgba(59,74,68,0.2)', padding: '0.25rem 0.5rem', borderRadius: '0.25rem' }}>SHAP Values</span>
          </div>
          <div style={{ flex: 1, backgroundColor: 'rgba(22, 27, 43, 0.5)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)', borderRadius: '2rem', padding: '2.5rem', borderTop: '1px solid rgba(255,255,255,0.05)', borderLeft: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '2rem', boxSizing: 'border-box' }}>
            
            {(() => {
              const rawShap = prediction.shap_values;
              const normalizedShap: { feature: string; value: number }[] = Array.isArray(rawShap)
                ? rawShap.map((item: any) => ({
                    feature: String(item.feature ?? item.name ?? ''),
                    value: Number(item.value ?? item.impact ?? 0),
                  }))
                : rawShap && typeof rawShap === 'object'
                ? Object.entries(rawShap)
                    .map(([feature, value]) => ({ feature, value: Number(value) }))
                    .sort((a, b) => Math.abs(b.value) - Math.abs(a.value))
                : [];

              if (normalizedShap.length === 0) {
                return (
                  <div style={{ color: '#bacac2', fontFamily: '"Inter", sans-serif', fontSize: '0.875rem', textAlign: 'center' }}>
                    No feature contributions available
                  </div>
                );
              }

              const maxAbsShap = Math.max(...normalizedShap.map((v) => Math.abs(v.value)), 1e-6);
              return normalizedShap.map((item, idx) => {
                const fillPercentage = Math.min((Math.abs(item.value) / maxAbsShap) * 85, 100);
                const isNegative = item.value < 0;
                return (
                  <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginTop: idx !== 0 ? '1rem' : 0, paddingTop: idx !== 0 ? '1rem' : 0, borderTop: idx !== 0 ? '1px solid rgba(59,74,68,0.1)' : 'none' }}>
                    <div style={{ width: '10rem', textAlign: 'right', fontFamily: '"Inter", sans-serif', fontSize: '0.875rem', fontWeight: 500, color: '#bacac2', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={item.feature}>{item.feature}</div>
                    <div style={{ flex: 1, height: '2rem', backgroundColor: '#090e1c', borderRadius: '0.25rem', overflow: 'hidden', position: 'relative', border: '1px solid rgba(59,74,68,0.1)' }}>
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${fillPercentage}%` }}
                        transition={{ delay: 0.2 + idx * 0.1, duration: 0.6, ease: 'easeOut' }}
                        style={{ position: 'absolute', top: 0, left: 0, height: '100%', backgroundImage: isNegative ? 'linear-gradient(to right, rgba(0,212,170,0.2), rgba(70,241,197,0.6))' : 'linear-gradient(to right, #93000a, #ffb4ab)' }}
                      ></motion.div>
                    </div>
                    <div style={{ width: '4rem', textAlign: 'right', fontFamily: 'monospace', fontSize: '0.875rem', fontWeight: 700, color: isNegative ? '#46f1c5' : '#ffb4ab' }}>
                      {item.value > 0 ? '+' : ''}{item.value.toFixed(2)}
                    </div>
                  </div>
                );
              });
            })()}
          </div>
        </div>
      </div>

      {/* Bottom Actions */}
      <div style={{ marginTop: 'auto', paddingTop: '2rem', borderTop: '1px solid rgba(59,74,68,0.1)', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '1rem', position: 'relative', zIndex: 10 }}>
        <button onClick={handleDownload} style={{ backgroundImage: 'linear-gradient(to bottom right, #46f1c5, #00d4aa)', color: '#00382b', fontFamily: '"Manrope", sans-serif', fontWeight: 700, padding: '1rem 2rem', borderRadius: '0.5rem', boxShadow: '0px 20px 40px rgba(40,223,181,0.08)', display: 'flex', alignItems: 'center', gap: '0.75rem', border: 'none', cursor: 'pointer', transition: 'box-shadow 0.2s', fontSize: '1rem' }}
           onMouseOver={(e) => e.currentTarget.style.boxShadow = '0px 25px 50px rgba(40,223,181,0.15)'}
           onMouseOut={(e) => e.currentTarget.style.boxShadow = '0px 20px 40px rgba(40,223,181,0.08)'}
        >
          <span className="material-icons" style={{ fontSize: '24px' }}>download</span> Download Report
        </button>
        <button onClick={handleCompare} style={{ backgroundColor: 'transparent', border: '1px solid rgba(59,74,68,0.3)', color: '#46f1c5', fontFamily: '"Manrope", sans-serif', fontWeight: 600, padding: '1rem 1.5rem', borderRadius: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', transition: 'background-color 0.2s', fontSize: '1rem' }}
           onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#161b2b'}
           onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
        >
          <span className="material-icons" style={{ fontSize: '24px' }}>compare_arrows</span> Compare with Another Drug
        </button>
        <button onClick={handle3D} style={{ backgroundColor: 'transparent', border: '1px solid rgba(59,74,68,0.3)', color: '#46f1c5', fontFamily: '"Manrope", sans-serif', fontWeight: 600, padding: '1rem 1.5rem', borderRadius: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', transition: 'background-color 0.2s', fontSize: '1rem' }}
           onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#161b2b'}
           onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
        >
          <span className="material-icons" style={{ fontSize: '24px' }}>3d_rotation</span> View in 3D
        </button>
      </div>

    </div>
  )
}
