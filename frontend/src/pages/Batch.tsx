import React, { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useDropzone } from 'react-dropzone'
import apiClient from '../api/client'

export default function Batch() {
  const [file, setFile] = useState<File | null>(null);
  const [step, setStep] = useState(1);
  const [jobId, setJobId] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
      setStep(2);
      setErrorMsg(null);
      const formData = new FormData();
      formData.append('file', acceptedFiles[0]);

      setStep(3);
      apiClient
        .post('/api/batch', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
        .then((res) => {
          const jid = res.data.job_id;
          setJobId(jid);
          const poll = setInterval(async () => {
            try {
              const statusRes = await apiClient.get(`/api/batch/${jid}`);
              if (statusRes.data.status === 'completed') {
                clearInterval(poll);
                setResults(statusRes.data.results || []);
                setStep(4);
              }
            } catch (err: any) {
              clearInterval(poll);
              setErrorMsg(err.message || 'Batch polling failed');
            }
          }, 1000);
        })
        .catch((err) => setErrorMsg(err.message || 'Batch upload failed'));
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept: {'text/csv': ['.csv']} });

  const handleDownloadPDF = async () => {
    if (!jobId) return;
    try {
      const response = await apiClient.get(`/api/batch/${jobId}/pdf`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Batch_Report_${jobId}.pdf`);
      document.body.appendChild(link);
      link.click();
    } catch (e: any) {
      setErrorMsg(e.message || 'PDF download failed');
    }
  };

  const steps = [
    { label: 'Upload', icon: 'check' },
    { label: 'Parse', icon: 'check' },
    { label: 'Predict', icon: 'memory' },
    { label: 'Report', icon: 'summarize' }
  ];

  return (
    <div style={{ flex: 1, padding: '2.5rem 1rem 6rem', margin: '0 auto', maxWidth: '80rem', width: '100%', display: 'flex', flexDirection: 'column', boxSizing: 'border-box' }}>
      
      {/* Header */}
      <div style={{ marginBottom: '3rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderBottom: '1px solid rgba(59,74,68,0.2)', paddingBottom: '1rem' }}>
        <div>
          <h1 style={{ fontFamily: '"Manrope", sans-serif', fontSize: '2.25rem', fontWeight: 800, letterSpacing: '-0.025em', color: '#ffffff', margin: '0 0 0.5rem 0' }}>Batch Screening</h1>
          <p style={{ fontFamily: '"Inter", sans-serif', color: '#bacac2', margin: 0 }}>Upload and process multiple compounds for hERG toxicity prediction.</p>
        </div>
      </div>

      {step < 3 && (
        <AnimatePresence>
          <motion.section 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            style={{ marginBottom: '4rem' }}
          >
            <div {...getRootProps()} style={{ backgroundColor: 'rgba(22, 27, 43, 0.7)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', borderRadius: '0.75rem', padding: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', transition: 'border-color 0.2s', cursor: 'pointer', boxShadow: '0px 20px 40px rgba(40,223,181,0.02)', border: isDragActive ? '2px dashed #46f1c5' : '2px dashed rgba(70,241,197,0.3)' }} onMouseOver={(e:any) => { if(!isDragActive) e.currentTarget.style.borderColor = 'rgba(70,241,197,0.6)' }} onMouseOut={(e:any) => { if(!isDragActive) e.currentTarget.style.borderColor = 'rgba(70,241,197,0.3)' }}>
              <input {...getInputProps()} />
              <div style={{ width: '4rem', height: '4rem', borderRadius: '50%', backgroundColor: '#2f3445', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem', transition: 'transform 0.2s', boxShadow: '0px 10px 20px rgba(40,223,181,0.05)' }}>
                 <span className="material-icons" style={{ fontSize: '1.875rem', color: '#46f1c5' }}>upload_file</span>
              </div>
              <h3 style={{ fontFamily: '"Manrope", sans-serif', fontSize: '1.25rem', fontWeight: 700, color: '#ffffff', margin: '0 0 0.5rem 0' }}>Drag & Drop CSV File</h3>
              <p style={{ fontFamily: '"Inter", sans-serif', fontSize: '0.875rem', color: '#bacac2', maxWidth: '28rem', margin: '0 0 1rem 0' }}>Or click to browse from your device.</p>
              <p style={{ fontFamily: '"Inter", sans-serif', fontSize: '0.75rem', color: '#00d4aa', textTransform: 'uppercase', letterSpacing: '0.05em', backgroundColor: 'rgba(70,241,197,0.1)', padding: '0.375rem 0.75rem', borderRadius: '0.25rem', margin: 0 }}>Upload CSV with columns: Drug Name, SMILES. Max 5000 rows.</p>
            </div>
          </motion.section>
        </AnimatePresence>
      )}

      {/* Stepper */}
      <section style={{ marginBottom: '4rem', position: 'relative', marginTop: '2rem' }}>
        <div style={{ position: 'absolute', top: '50%', left: 0, width: '100%', height: '0.125rem', backgroundColor: '#3b4a44', zIndex: -10, transform: 'translateY(-50%)', borderRadius: '9999px', overflow: 'hidden' }}>
          <div style={{ height: '100%', backgroundColor: '#46f1c5', transition: 'width 1s ease-in-out', width: `${(step / 4) * 100}%` }}></div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', maxWidth: '48rem', margin: '0 auto' }}>
          {steps.map((s, idx) => {
            const stepNum = idx + 1;
            const isCompleted = step > stepNum;
            const isActive = step === stepNum;
            
            return (
              <div key={s.label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', backgroundColor: '#090e1c', padding: '0.5rem 1rem 0 1rem', margin: '0 -1rem' }}>
                {isCompleted ? (
                   <div style={{ width: '2rem', height: '2rem', borderRadius: '50%', backgroundColor: '#46f1c5', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.5rem', boxShadow: '0 0 15px rgba(70,241,197,0.3)' }}>
                     <span className="material-icons" style={{ color: '#00382b', fontSize: '0.875rem', fontWeight: 'bold' }}>check</span>
                   </div>
                ) : isActive ? (
                   <div style={{ width: '2rem', height: '2rem', borderRadius: '50%', backgroundColor: '#2f3445', border: '2px solid #46f1c5', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.5rem', boxShadow: '0 0 20px rgba(70,241,197,0.2)' }}>
                     <span className="material-icons" style={{ color: '#46f1c5', fontSize: '0.875rem' }}>{s.icon}</span>
                   </div>
                ) : (
                   <div style={{ width: '2rem', height: '2rem', borderRadius: '50%', backgroundColor: '#2f3445', border: '2px solid rgba(133,148,141,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.5rem' }}>
                     <span className="material-icons" style={{ color: '#85948d', fontSize: '0.875rem' }}>{s.icon}</span>
                   </div>
                )}
                <span style={{ fontSize: '0.75rem', fontFamily: '"Inter", sans-serif', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.25rem', color: (isActive || isCompleted) ? '#46f1c5' : '#85948d', fontWeight: (isActive || isCompleted) ? 600 : 'normal' }}>{s.label}</span>
                {isActive && s.label === 'Predict' && results.length > 0 && <span style={{ fontSize: '10px', color: '#00d4aa', fontFamily: 'monospace' }}>90%</span>}
                {isActive && s.label === 'Predict' && results.length === 0 && <span style={{ fontSize: '10px', color: '#00d4aa', fontFamily: 'monospace' }}>Processing...</span>}
              </div>
            )
          })}
        </div>
      </section>

      {/* Main Section: Data Table */}
      {step >= 3 && (
        <motion.section 
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           style={{ backgroundColor: 'rgba(22, 27, 43, 0.7)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', borderRadius: '0.75rem', overflow: 'hidden', marginBottom: '2rem', borderTop: '1px solid rgba(255,255,255,0.05)', borderLeft: '1px solid rgba(255,255,255,0.05)', boxShadow: '0px 20px 40px rgba(0,0,0,0.2)' }}
        >
          <div style={{ overflowX: 'auto', minHeight: '300px' }}>
             <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
               <thead>
                 <tr style={{ backgroundColor: 'rgba(59,74,68,0.5)', borderBottom: '1px solid rgba(133,148,141,0.2)', fontSize: '0.75rem', fontFamily: '"Inter", sans-serif', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#bacac2' }}>
                   <th style={{ padding: '1rem', fontWeight: 600 }}>
                     <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', cursor: 'pointer' }}>
                       <span>Drug Name</span>
                       <span className="material-icons" style={{ fontSize: '14px' }}>arrow_drop_down</span>
                     </div>
                   </th>
                   <th style={{ padding: '1rem', fontWeight: 600, width: '25%' }}>SMILES</th>
                   <th style={{ padding: '1rem', fontWeight: 600, textAlign: 'center' }}>Verdict</th>
                   <th style={{ padding: '1rem', fontWeight: 600, textAlign: 'right' }}>Confidence</th>
                   <th style={{ padding: '1rem', fontWeight: 600, textAlign: 'right' }}>hERG Risk</th>
                   <th style={{ padding: '1rem', fontWeight: 600, textAlign: 'center' }}>Action</th>
                 </tr>
               </thead>
               <tbody style={{ fontSize: '0.875rem', fontFamily: '"Inter", sans-serif' }}>
                 
                 <AnimatePresence>
                   {results.length > 0 ? (
                     results.map((r: any, idx) => {
                       const isToxic = r.verdict === 'CARDIOTOXIC';
                       return (
                         <motion.tr 
                           initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: idx * 0.05 }}
                           key={idx} style={{ transition: 'background-color 0.2s', borderBottom: '1px solid rgba(133,148,141,0.1)' }} onMouseOver={(e:any) => e.currentTarget.style.backgroundColor='rgba(47, 52, 69, 0.3)'} onMouseOut={(e:any) => e.currentTarget.style.backgroundColor='transparent'}
                         >
                           <td style={{ padding: '1rem', fontWeight: 600, color: '#ffffff' }}>{r.drug_name}</td>
                           <td style={{ padding: '1rem', fontFamily: 'monospace', fontSize: '0.75rem', color: '#bacac2', maxWidth: '150px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={r.smiles}>{r.smiles}</td>
                           <td style={{ padding: '1rem', textAlign: 'center' }}>
                              {isToxic ? (
                                <span style={{ display: 'inline-flex', alignItems: 'center', padding: '0.125rem 0.5rem', borderRadius: '0.25rem', fontSize: '0.75rem', fontWeight: 500, backgroundColor: 'rgba(255,180,171,0.2)', color: '#ffb4ab', border: '1px solid rgba(255,180,171,0.2)' }}>
                                   <span style={{ width: '0.375rem', height: '0.375rem', borderRadius: '50%', backgroundColor: '#ffb4ab', marginRight: '0.375rem' }}></span>Cardiotoxic
                                </span>
                              ) : (
                                <span style={{ display: 'inline-flex', alignItems: 'center', padding: '0.125rem 0.5rem', borderRadius: '0.25rem', fontSize: '0.75rem', fontWeight: 500, backgroundColor: 'rgba(70,241,197,0.1)', color: '#46f1c5', border: '1px solid rgba(70,241,197,0.2)' }}>
                                   <span style={{ width: '0.375rem', height: '0.375rem', borderRadius: '50%', backgroundColor: '#46f1c5', marginRight: '0.375rem' }}></span>Safe
                                </span>
                              )}
                           </td>
                           <td style={{ padding: '1rem', textAlign: 'right', fontFamily: 'monospace', color: '#bacac2' }}>{(r.confidence * 100).toFixed(1)}%</td>
                           <td style={{ padding: '1rem', textAlign: 'right', fontFamily: 'monospace', color: r.herg_risk === 'HIGH' ? '#ffb4ab' : '#46f1c5' }}>{r.herg_risk}</td>
                           <td style={{ padding: '1rem', textAlign: 'center' }}>
                             <button style={{ color: '#85948d', backgroundColor: 'transparent', border: 'none', cursor: 'pointer', transition: 'color 0.2s' }} onMouseOver={(e:any) => e.currentTarget.style.color='#46f1c5'} onMouseOut={(e:any) => e.currentTarget.style.color='#85948d'}>
                               <span className="material-icons" style={{ fontSize: '1.25rem' }}>visibility</span>
                             </button>
                           </td>
                         </motion.tr>
                       )
                     })
                   ) : (
                     <tr>
                        <td colSpan={6} style={{ padding: '4rem', textAlign: 'center', color: '#bacac2', fontFamily: '"Inter", sans-serif', height: '16rem' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                            <span className="material-icons" style={{ fontSize: '2.5rem', color: 'rgba(70,241,197,0.5)', marginBottom: '1rem' }}>hourglass_empty</span>
                            Processing your batch...
                          </div>
                        </td>
                     </tr>
                   )}
                 </AnimatePresence>

               </tbody>
             </table>
          </div>
          
          {/* Batch results pagination */}
          {results.length > 0 && (
            <div style={{ padding: '1rem', borderTop: '1px solid rgba(133,148,141,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'rgba(22, 27, 43, 0.5)' }}>
              <span style={{ fontSize: '0.75rem', color: '#bacac2' }}>Showing 1-{results.length} of {results.length} records</span>
              <div style={{ display: 'flex', gap: '0.25rem' }}>
                <button style={{ width: '2rem', height: '2rem', borderRadius: '0.25rem', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#46f1c5', color: '#00382b', fontWeight: 'bold', fontSize: '0.875rem', border: 'none', cursor: 'pointer' }}>1</button>
              </div>
            </div>
          )}

        </motion.section>
      )}

      {/* Action Bar */}
      {step === 4 && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '0.5rem' }}>
          <button style={{ backgroundColor: 'transparent', border: '1px solid rgba(133,148,141,0.3)', color: '#ffffff', fontFamily: '"Manrope", sans-serif', fontWeight: 600, padding: '0.5rem 1rem', borderRadius: '0.5rem', cursor: 'pointer', transition: 'background-color 0.2s', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }} onMouseOver={(e:any) => e.currentTarget.style.backgroundColor='rgba(22, 27, 43, 1)'} onMouseOut={(e:any) => e.currentTarget.style.backgroundColor='transparent'}>
            <span className="material-icons" style={{ fontSize: '0.875rem' }}>flag</span> Flag for Review
          </button>
          <button style={{ backgroundColor: 'transparent', border: '1px solid rgba(133,148,141,0.3)', color: '#ffffff', fontFamily: '"Manrope", sans-serif', fontWeight: 600, padding: '0.5rem 1rem', borderRadius: '0.5rem', cursor: 'pointer', transition: 'background-color 0.2s', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }} onMouseOver={(e:any) => e.currentTarget.style.backgroundColor='rgba(22, 27, 43, 1)'} onMouseOut={(e:any) => e.currentTarget.style.backgroundColor='transparent'}>
             <span className="material-icons" style={{ fontSize: '0.875rem' }}>download</span> Export CSV
          </button>
          <button onClick={handleDownloadPDF} style={{ background: 'linear-gradient(to bottom right, #46f1c5, #67ffdb)', color: '#00382b', fontFamily: '"Manrope", sans-serif', fontWeight: 'bold', padding: '0.5rem 1.25rem', borderRadius: '0.5rem', cursor: 'pointer', border: 'none', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', boxShadow: '0px 10px 20px rgba(40,223,181,0.2)' }}>
            <span className="material-icons" style={{ fontSize: '0.875rem' }}>picture_as_pdf</span> Generate PDF Report
          </button>
        </motion.div>
      )}

    </div>
  )
}
