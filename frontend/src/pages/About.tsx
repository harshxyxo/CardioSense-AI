import React from 'react'
import { motion } from 'framer-motion'

export default function About() {
  return (
    <div style={{ flex: 1, padding: '2.5rem 1rem 6rem', margin: '0 auto', maxWidth: '80rem', width: '100%', display: 'flex', flexDirection: 'column', gap: '4rem', overflowX: 'hidden', boxSizing: 'border-box' }}>
      
      {/* Hero Section */}
      <section style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 7fr) minmax(0, 5fr)', gap: '4rem', alignItems: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', paddingRight: '3rem' }}>
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.25rem 0.75rem', borderRadius: '9999px', border: '1px solid rgba(133,148,141,0.3)', backgroundColor: 'rgba(22, 27, 43, 0.5)', width: 'fit-content' }}>
             <span style={{ width: '0.5rem', height: '0.5rem', borderRadius: '50%', backgroundColor: '#46f1c5', animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite' }}></span>
             <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#bacac2', fontWeight: 500, fontFamily: '"Inter", sans-serif' }}>Core Architecture</span>
          </motion.div>
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={{ fontFamily: '"Manrope", sans-serif', fontSize: '3.75rem', fontWeight: 800, letterSpacing: '-0.05em', lineHeight: 1.1, color: '#ffffff', margin: 0 }}>
             Predictive Intelligence at the <span style={{ background: 'linear-gradient(to bottom right, #46f1c5, #1d9d83)', WebkitBackgroundClip: 'text', color: 'transparent' }}>Molecular Level</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} style={{ fontFamily: '"Inter", sans-serif', fontSize: '1.125rem', color: '#bacac2', lineHeight: 1.625, maxWidth: '42rem', margin: 0 }}>
             Our methodology combines advanced sequence modeling with robust molecular featurization to deliver unprecedented accuracy in cardiac toxicity prediction, transforming clinical safety paradigms.
          </motion.p>
        </div>
        <div style={{ position: 'relative' }}>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 }} style={{ backgroundColor: 'rgba(22, 27, 43, 0.7)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', borderRadius: '0.75rem', padding: '2rem', position: 'relative', overflow: 'hidden', height: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderTop: '1px solid rgba(255,255,255,0.05)', borderLeft: '1px solid rgba(255,255,255,0.05)', boxShadow: '0px 20px 40px rgba(40,223,181,0.05)' }}>
            <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, rgba(70,241,197,0.1), rgba(22, 27, 43, 0.8), rgba(47, 52, 69, 0.9))' }}></div>
            {/* Decorative overlay elements */}
            <div style={{ position: 'absolute', top: '1rem', left: '1rem', fontSize: '0.75rem', color: 'rgba(70,241,197,0.7)', letterSpacing: '0.1em', textTransform: 'uppercase', fontFamily: '"Inter", sans-serif' }}>Target: hERG</div>
            <div style={{ position: 'absolute', bottom: '1rem', right: '1rem', display: 'flex', gap: '0.25rem', alignItems: 'flex-end' }}>
               <span style={{ display: 'block', width: '0.25rem', height: '1rem', backgroundColor: 'rgba(70,241,197,0.4)', borderRadius: '9999px' }}></span>
               <span style={{ display: 'block', width: '0.25rem', height: '1.5rem', backgroundColor: 'rgba(70,241,197,0.6)', borderRadius: '9999px' }}></span>
               <span style={{ display: 'block', width: '0.25rem', height: '0.75rem', backgroundColor: 'rgba(70,241,197,0.4)', borderRadius: '9999px' }}></span>
               <span style={{ display: 'block', width: '0.25rem', height: '2rem', backgroundColor: '#46f1c5', borderRadius: '9999px' }}></span>
            </div>
            <span className="material-icons" style={{ fontSize: '4.5rem', color: 'rgba(70,241,197,0.8)', position: 'relative', zIndex: 10, animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite' }}>science</span>
          </motion.div>
        </div>
      </section>

      {/* Metrics Highlights */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} style={{ backgroundColor: 'rgba(22, 27, 43, 0.7)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', borderRadius: '0.75rem', padding: '2.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', borderTop: '1px solid rgba(255,255,255,0.05)', borderLeft: '1px solid rgba(255,255,255,0.05)', boxShadow: '0px 10px 30px rgba(0,0,0,0.2)', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: 0, right: 0, width: '8rem', height: '8rem', backgroundColor: 'rgba(70,241,197,0.1)', borderBottomLeftRadius: '100%', transition: 'transform 0.5s' }} className="hover-scale"></div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '3rem', position: 'relative', zIndex: 10 }}>
            <h3 style={{ fontFamily: '"Manrope", sans-serif', fontSize: '1.25rem', fontWeight: 700, color: '#ffffff', letterSpacing: '-0.025em', margin: 0 }}>Predictive Accuracy</h3>
            <span className="material-icons" style={{ color: '#46f1c5' }}>analytics</span>
          </div>
          <div style={{ position: 'relative', zIndex: 10 }}>
            <div style={{ fontFamily: '"Manrope", sans-serif', fontSize: '4.5rem', fontWeight: 800, color: '#ffffff', letterSpacing: '-0.05em', marginBottom: '0.5rem', lineHeight: 1 }}>0.91</div>
            <div style={{ fontFamily: '"Inter", sans-serif', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#46f1c5', fontWeight: 500 }}>ROC-AUC Score</div>
          </div>
        </motion.div>
        
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }} style={{ backgroundColor: 'rgba(22, 27, 43, 0.7)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', borderRadius: '0.75rem', padding: '2.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', position: 'relative', overflow: 'hidden', borderTop: '1px solid rgba(206,193,248,0.2)', borderLeft: '1px solid rgba(255,255,255,0.05)', boxShadow: '0px 10px 30px rgba(0,0,0,0.2)' }}>
          <div style={{ position: 'absolute', top: 0, right: 0, width: '8rem', height: '8rem', backgroundColor: 'rgba(206,193,248,0.1)', borderBottomLeftRadius: '100%', transition: 'transform 0.5s' }} className="hover-scale"></div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '3rem', position: 'relative', zIndex: 10 }}>
            <h3 style={{ fontFamily: '"Manrope", sans-serif', fontSize: '1.25rem', fontWeight: 700, color: '#ffffff', letterSpacing: '-0.025em', margin: 0 }}>Model Reliability</h3>
            <span className="material-icons" style={{ color: '#cec1f8' }}>troubleshoot</span>
          </div>
          <div style={{ position: 'relative', zIndex: 10 }}>
            <div style={{ fontFamily: '"Manrope", sans-serif', fontSize: '4.5rem', fontWeight: 800, background: 'linear-gradient(to bottom right, #cec1f8, #b6a4f5)', WebkitBackgroundClip: 'text', color: 'transparent', letterSpacing: '-0.05em', marginBottom: '0.5rem', lineHeight: 1 }}>0.87</div>
            <div style={{ fontFamily: '"Inter", sans-serif', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#cec1f8', fontWeight: 500 }}>F1 Score</div>
          </div>
        </motion.div>
      </section>

      {/* Vertical Timeline: Pipeline */}
      <section style={{ position: 'relative' }}>
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} style={{ marginBottom: '4rem' }}>
          <h2 style={{ fontFamily: '"Manrope", sans-serif', fontSize: '2.25rem', fontWeight: 800, letterSpacing: '-0.05em', color: '#ffffff', marginBottom: '1rem', margin: '0 0 1rem 0' }}>Inference Pipeline</h2>
          <p style={{ fontFamily: '"Inter", sans-serif', color: '#bacac2', maxWidth: '42rem', margin: 0 }}>A deterministic, multi-stage architecture designed for high-throughput clinical evaluation.</p>
        </motion.div>
        
        <div style={{ position: 'relative', paddingLeft: '3rem', borderLeft: '1px solid rgba(133,148,141,0.3)', display: 'flex', flexDirection: 'column', gap: '4rem' }}>
          {[
            { icon: "keyboard", title: "Input SMILES", desc: "Ingestion of raw chemical notation. Standardized string representation of molecular structure." },
            { icon: "join_inner", title: "Molecular Featurization (RDKit)", desc: "Converting strings to high-dimensional numerical descriptors. Extraction of key physiochemical properties." },
            { icon: "balance", title: "SMOTE Balancing", desc: "Addressing class imbalance in underlying training distributions. Synthetic minority over-sampling for robust decision boundaries." },
            { icon: "memory", title: "Transformer Encoding", desc: "Deep learning sequence modeling via multi-head self-attention. Capturing complex spatial dependencies within the molecule.", glow: true },
            { icon: "monitor_heart", title: "Cardiac Toxicity Prediction", desc: "Final inference generation via feed-forward dense layers. Binary classification of hERG liability risk." },
            { icon: "visibility", title: "Attention Explanation", desc: "Atom-level risk mapping for clinical interpretability. Visualizing substructures driving the toxicity prediction." }
          ].map((step, idx) => (
             <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: idx * 0.1 }} key={idx} style={{ position: 'relative', display: 'flex' }} className="timeline-item">
                <div style={{ position: 'absolute', left: '-3.875rem', width: '1.5rem', height: '1.5rem', borderRadius: '50%', backgroundColor: '#090e1c', border: step.glow ? '2px solid #46f1c5' : '2px solid rgba(133,148,141,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: step.glow ? '0 0 10px rgba(70,241,197,0.5)' : 'none', top: '50%', transform: 'translateY(-50%)', transition: 'border-color 0.2s' }}>
                   <div style={{ width: '0.5rem', height: '0.5rem', borderRadius: '50%', backgroundColor: step.glow ? '#46f1c5' : 'rgba(133,148,141,0.5)', transition: 'background-color 0.2s' }} className="timeline-dot"></div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '3rem' }}>
                   <div style={{ width: '4rem', height: '4rem', borderRadius: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, backgroundColor: step.glow ? '#2f3445' : '#161b2b', border: step.glow ? '1px solid rgba(70,241,197,0.3)' : '1px solid rgba(133,148,141,0.2)', boxShadow: step.glow ? '0 0 20px rgba(70,241,197,0.15)' : '0px 10px 20px rgba(0,0,0,0.2)' }}>
                      <span className="material-icons" style={{ fontSize: '1.5rem', color: step.glow ? '#46f1c5' : '#85948d' }}>{step.icon}</span>
                   </div>
                   <div>
                      <h4 style={{ fontFamily: '"Manrope", sans-serif', fontSize: '1.25rem', fontWeight: 700, color: '#ffffff', marginBottom: '0.5rem', margin: '0 0 0.5rem 0' }}>{step.title}</h4>
                      <p style={{ fontFamily: '"Inter", sans-serif', fontSize: '0.875rem', color: '#bacac2', lineHeight: 1.625, maxWidth: '32rem', margin: 0 }}>{step.desc}</p>
                   </div>
                </div>
             </motion.div>
          ))}
        </div>
      </section>

      {/* Architecture Diagram */}
      <motion.section initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} style={{ backgroundColor: 'rgba(22, 27, 43, 0.7)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', borderRadius: '1rem', padding: '4rem', borderTop: '1px solid rgba(255,255,255,0.05)', borderLeft: '1px solid rgba(255,255,255,0.05)', boxShadow: '0px 20px 50px rgba(0,0,0,0.3)' }}>
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <h2 style={{ fontFamily: '"Manrope", sans-serif', fontSize: '1.875rem', fontWeight: 800, color: '#ffffff', marginBottom: '1rem', margin: '0 0 1rem 0' }}>Transformer Block Architecture</h2>
          <p style={{ fontFamily: '"Inter", sans-serif', color: '#bacac2', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.1em', margin: 0 }}>Simplified Representation</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '2rem', maxWidth: '56rem', margin: '0 auto', flexWrap: 'wrap' }}>
          {/* Input */}
          <div style={{ backgroundColor: '#2f3445', padding: '1rem 1.5rem', borderRadius: '0.5rem', border: '1px solid rgba(133,148,141,0.3)', textAlign: 'center' }}>
             <span style={{ fontFamily: '"Inter", sans-serif', fontSize: '0.875rem', color: '#ffffff', fontWeight: 500 }}>Input Embeddings</span>
          </div>
          <span className="material-icons" style={{ color: '#85948d' }}>arrow_forward</span>
          
          {/* Multi-Head Attention */}
          <div style={{ backgroundColor: 'rgba(22, 27, 43, 1)', padding: '1rem 1.5rem', borderRadius: '0.5rem', border: '1px solid rgba(70,241,197,0.3)', boxShadow: '0 0 15px rgba(70,241,197,0.1)', textAlign: 'center', position: 'relative' }}>
             <div style={{ position: 'absolute', top: '-0.5rem', right: '-0.5rem', width: '1rem', height: '1rem', backgroundColor: '#46f1c5', borderRadius: '50%', filter: 'blur(2px)' }}></div>
             <span style={{ fontFamily: '"Inter", sans-serif', fontSize: '0.875rem', color: '#46f1c5', fontWeight: 500 }}>Multi-Head Attention</span>
          </div>
          <span className="material-icons" style={{ color: '#85948d' }}>arrow_forward</span>
          
          {/* Feed Forward */}
          <div style={{ backgroundColor: '#2f3445', padding: '1rem 1.5rem', borderRadius: '0.5rem', border: '1px solid rgba(133,148,141,0.3)', textAlign: 'center' }}>
             <span style={{ fontFamily: '"Inter", sans-serif', fontSize: '0.875rem', color: '#ffffff', fontWeight: 500 }}>Feed Forward</span>
          </div>
          <span className="material-icons" style={{ color: '#85948d' }}>arrow_forward</span>
          
          {/* Output */}
          <div style={{ backgroundColor: '#2f3445', padding: '1rem 1.5rem', borderRadius: '0.5rem', border: '1px solid rgba(133,148,141,0.3)', textAlign: 'center' }}>
             <span style={{ fontFamily: '"Inter", sans-serif', fontSize: '0.875rem', color: '#ffffff', fontWeight: 500 }}>Output Probabilities</span>
          </div>
        </div>
      </motion.section>

      <style>{`
         @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: .5; }
         }
         .hover-scale { transform: scale(1); }
         .hover-scale:hover { transform: scale(1.1); }
         .timeline-item:hover .timeline-dot { background-color: #46f1c5 !important; }
         @media (max-width: 768px) {
           .material-icons.arrow_forward { transform: rotate(90deg); }
         }
      `}</style>
    </div>
  )
}
