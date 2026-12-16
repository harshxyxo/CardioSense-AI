import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import apiClient from '../api/client'

export default function Landing() {
  const navigate = useNavigate();
  const [heroPred, setHeroPred] = useState<any>(null);
  const [aboutMetrics, setAboutMetrics] = useState<any>(null);
  const [loadingHero,setLoadingHero]=useState(true);
  const [heroError,setHeroError]=useState<string|null>(null);
  const [health,setHealth]=useState<any>(null);

  useEffect(() => {
    apiClient.post('/api/predict', { smiles: 'CN(C)CCN(C)S(=O)(=O)c1ccc(cc1)NC(=O)NCC', model: 'xgboost', include_heatmap: false })
      .then((res) => setHeroPred(res.data))
      .catch((e) => setHeroError(e.message))
      .finally(()=>setLoadingHero(false));
    apiClient.get('/api/health').then(r=>setHealth(r.data)).catch(()=>setHealth(null));
    apiClient.get('/api/about/metrics')
      .then((res) => setAboutMetrics(res.data))
      .catch(() => {});
  }, []);

  const handleAnalyze = () => navigate('/predict');
  const handleDemo = () => {
    if (heroPred?.analysis_id) {
      navigate(`/results?id=${heroPred.analysis_id}`, { state: { prediction: heroPred } });
    } else {
      navigate('/predict');
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: i * 0.1,
        duration: 0.5,
        ease: "easeOut"
      }
    })
  };

  return (
    <>

      <div style={{ flexGrow: 1, position: 'relative', zIndex: 10, paddingTop: '8rem', paddingBottom: '6rem' }}>
      {/* Hero Section */}
      <section style={{ maxWidth: '80rem', margin: '0 auto', padding: '0 2rem', position: 'relative' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '4rem', alignItems: 'center' }}>
          
          {/* Text Content */}
          <div style={{ paddingRight: '4rem', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <motion.h1 
              initial={{ opacity: 0, x: -30 }} 
              animate={{ opacity: 1, x: 0 }} 
              transition={{ duration: 0.6 }}
              style={{ fontFamily: '"Manrope", sans-serif', fontSize: '3.75rem', fontWeight: 800, letterSpacing: '-0.02em', color: '#ffffff', lineHeight: 1.1, margin: 0 }}
            >
              Predict Cardiac Toxicity <br/>
              <span style={{ color: 'transparent', backgroundImage: 'linear-gradient(to bottom right, #46f1c5, #00d4aa)', WebkitBackgroundClip: 'text', backgroundClip: 'text' }}>Before It Happens</span>
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              transition={{ delay: 0.3, duration: 0.6 }}
              style={{ fontFamily: '"Inter", sans-serif', fontSize: '1.125rem', color: '#bacac2', maxWidth: '36rem', lineHeight: 1.625, margin: 0 }}
            >
              Harness machine-learning models (Random Forest, XGBoost, ChemBERTa) and SMOTE balancing to analyze drug molecular structures.
            </motion.p>
            <motion.div 
              initial={{ opacity: 0, y: 20 }} 
              animate={{ opacity: 1, y: 0 }} 
              transition={{ delay: 0.5, duration: 0.5 }}
              style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', paddingTop: '1rem' }}
            >
              <button onClick={handleAnalyze} style={{ backgroundImage: 'linear-gradient(to bottom right, #46f1c5, #00d4aa)', color: '#00382b', fontFamily: '"Manrope", sans-serif', fontWeight: 700, padding: '0.75rem 2rem', borderRadius: '0.5rem', boxShadow: '0px 20px 40px rgba(40,223,181,0.08)', cursor: 'pointer', border: 'none', transition: 'opacity 0.2s', fontSize: '1rem' }}
                onMouseOver={(e) => e.currentTarget.style.opacity = '0.9'} 
                onMouseOut={(e) => e.currentTarget.style.opacity = '1'}
              >
                Analyze Drug
              </button>
              <button onClick={handleDemo} style={{ border: '1px solid rgba(133,148,141,0.15)', color: '#46f1c5', fontFamily: '"Manrope", sans-serif', fontWeight: 700, padding: '0.75rem 2rem', borderRadius: '0.5rem', backgroundColor: 'transparent', cursor: 'pointer', transition: 'background-color 0.2s', fontSize: '1rem' }}
                onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#161b2b'} 
                onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                View Demo
              </button>
            </motion.div>
          </div>

          {/* Visual Content (Glassmorphic Card showing "Data") */}
          <div style={{ position: 'relative' }}>
            {/* Glow effect behind */}
            <div style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(70, 241, 197, 0.1)', filter: 'blur(100px)', borderRadius: '9999px' }}></div>
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }} 
              animate={{ opacity: 1, scale: 1 }} 
              transition={{ delay: 0.3, duration: 0.6 }}
              style={{ backgroundColor: 'rgba(22, 27, 43, 0.7)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', borderRadius: '0.75rem', padding: '2rem', borderTop: '1px solid rgba(133,148,141,0.2)', borderLeft: '1px solid rgba(133,148,141,0.2)', position: 'relative', zIndex: 10, boxSizing: 'border-box' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                <span style={{ fontFamily: '"Manrope", sans-serif', fontWeight: 700, color: '#ffffff', letterSpacing: '-0.02em', fontSize: '1rem' }}>Compound Analysis</span>
                <span className="material-icons" style={{ color: '#46f1c5', fontSize: '24px' }}>science</span>
              </div>
              
              <div style={{ height: '12rem', width: '100%', borderRadius: '0.5rem', backgroundColor: '#161b2b', marginBottom: '1.5rem', display:'grid',placeItems:'center',color:'#85948d' }}>
                {loadingHero?'Loading real prediction...':heroError?heroError:'Real Dofetilide prediction'}
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(59,74,68,0.15)', paddingBottom: '0.5rem' }}>
                  <span style={{ fontFamily: '"Inter", sans-serif', fontSize: '0.875rem', color: '#bacac2' }}>Toxicity Risk Score</span>
                  <span style={{ fontFamily: '"Manrope", sans-serif', fontWeight: 700, color: '#46f1c5', fontSize: '1rem' }}>{loadingHero?'Loading':heroError?'Error':`${(heroPred?.probability*100).toFixed(1)}%`}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(59,74,68,0.15)', paddingBottom: '0.5rem' }}>
                  <span style={{ fontFamily: '"Inter", sans-serif', fontSize: '0.875rem', color: '#bacac2' }}>Confidence Interval</span>
                  <span style={{ fontFamily: '"Manrope", sans-serif', fontWeight: 700, color: '#ffffff', fontSize: '1rem' }}>{loadingHero?'Loading':heroError?'Error':`${(heroPred?.confidence_score*100).toFixed(1)}%`}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontFamily: '"Inter", sans-serif', fontSize: '0.875rem', color: '#bacac2' }}>Analysis Model</span>
                  <span style={{ fontFamily: '"Manrope", sans-serif', fontWeight: 700, color: '#ffffff', fontSize: '1rem' }}>{loadingHero?'Loading':heroError?'Error':heroPred?.model_used?.toUpperCase()}</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section (Bento/Asymmetric) */}
      <section style={{ maxWidth: '80rem', margin: '0 auto', padding: '0 2rem', marginTop: '8rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '2rem' }}>
          
          {/* Feature 1 */}
          <motion.div custom={0} variants={cardVariants} initial="hidden" animate="visible" style={{ backgroundColor: 'rgba(22, 27, 43, 0.7)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', borderRadius: '0.75rem', padding: '2rem', borderTop: '1px solid rgba(133,148,141,0.2)', borderLeft: '1px solid rgba(133,148,141,0.2)', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', bottom: '-2.5rem', right: '-2.5rem', width: '8rem', height: '8rem', backgroundColor: 'rgba(70, 241, 197, 0.05)', filter: 'blur(40px)', borderRadius: '9999px' }}></div>
            <span className="material-icons" style={{ color: '#46f1c5', fontSize: '36px', marginBottom: '1.5rem' }}>memory</span>
            <h3 style={{ fontFamily: '"Manrope", sans-serif', fontWeight: 700, fontSize: '1.25rem', color: '#ffffff', marginBottom: '0.75rem', marginTop: 0 }}>Transformer AI</h3>
            <p style={{ fontFamily: '"Inter", sans-serif', fontSize: '0.875rem', color: '#bacac2', lineHeight: 1.625, margin: 0 }}>
              Utilizing state-of-the-art attention mechanisms to interpret complex chemical sequences and predict binding affinities.
            </p>
          </motion.div>
          
          {/* Feature 2 */}
          <motion.div custom={1} variants={cardVariants} initial="hidden" animate="visible" style={{ backgroundColor: 'rgba(22, 27, 43, 0.7)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', borderRadius: '0.75rem', padding: '2rem', borderTop: '1px solid rgba(133,148,141,0.2)', borderLeft: '1px solid rgba(133,148,141,0.2)', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', bottom: '-2.5rem', right: '-2.5rem', width: '8rem', height: '8rem', backgroundColor: 'rgba(70, 241, 197, 0.05)', filter: 'blur(40px)', borderRadius: '9999px' }}></div>
            <span className="material-icons" style={{ color: '#46f1c5', fontSize: '36px', marginBottom: '1.5rem' }}>balance</span>
            <h3 style={{ fontFamily: '"Manrope", sans-serif', fontWeight: 700, fontSize: '1.25rem', color: '#ffffff', marginBottom: '0.75rem', marginTop: 0 }}>SMOTE Balancing</h3>
            <p style={{ fontFamily: '"Inter", sans-serif', fontSize: '0.875rem', color: '#bacac2', lineHeight: 1.625, margin: 0 }}>
              Advanced synthetic minority over-sampling technique ensures robust model performance even with imbalanced datasets.
            </p>
          </motion.div>
          
          {/* Feature 3 */}
          <motion.div custom={2} variants={cardVariants} initial="hidden" animate="visible" style={{ backgroundColor: 'rgba(22, 27, 43, 0.7)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', borderRadius: '0.75rem', padding: '2rem', borderTop: '1px solid rgba(133,148,141,0.2)', borderLeft: '1px solid rgba(133,148,141,0.2)', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', bottom: '-2.5rem', right: '-2.5rem', width: '8rem', height: '8rem', backgroundColor: 'rgba(70, 241, 197, 0.05)', filter: 'blur(40px)', borderRadius: '9999px' }}></div>
            <span className="material-icons" style={{ color: '#46f1c5', fontSize: '36px', marginBottom: '1.5rem' }}>biotech</span>
            <h3 style={{ fontFamily: '"Manrope", sans-serif', fontWeight: 700, fontSize: '1.25rem', color: '#ffffff', marginBottom: '0.75rem', marginTop: 0 }}>Atom-Level Explanation</h3>
            <p style={{ fontFamily: '"Inter", sans-serif', fontSize: '0.875rem', color: '#bacac2', lineHeight: 1.625, margin: 0 }}>
              Transparent AI decisions. Pinpoint exact functional groups and atomic interactions driving toxicity predictions.
            </p>
          </motion.div>

        </div>
      </section>
    </div>
    </>
  )
}
