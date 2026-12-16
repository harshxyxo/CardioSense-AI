import React, { useEffect, useState } from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import apiClient from '../api/client'
import { useSearchParams } from 'react-router-dom'

export default function Performance() {
  const [data, setData] = useState<any>(null);
  const [split, setSplit] = useState<'train' | 'test' | 'cv'>('test');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [params]=useSearchParams();
  const variantParam=params.get('variant');
  const [variant,setVariant]=useState(variantParam==='none'||variantParam==='SMOTE'||variantParam==='BorderlineSMOTE'||variantParam==='ADASYN'?variantParam:'none');

  useEffect(() => {
    setErrorMsg(null);
    apiClient
      .get('/api/models/performance', { params: { split, variant } })
      .then((res) => setData(res.data))
      .catch((err) => setErrorMsg(err.message || 'Failed to load performance metrics'));
  }, [split,variant]);

  if (errorMsg) return <div style={{ padding: '2rem', color: '#ffb4ab' }}>{errorMsg}</div>;
  if (!data) return <div style={{ padding: '2rem', color: '#bacac2' }}>Loading performance metrics...</div>;

  const models = data?.models && typeof data.models === 'object' ? data.models : {};
  const metricsFor = (name: string) => {
    const model = models[name];
    return model?.status === 'trained' && model.metrics && typeof model.metrics === 'object'
      ? model.metrics
      : {};
  };
  const tfMetrics = metricsFor('transformer');
  const xgbMetrics = metricsFor('xgboost');
  const rfMetrics = metricsFor('rf');
  const metricValue = (metrics: any, key: string) =>
    typeof metrics?.[key] === 'number' && Number.isFinite(metrics[key])
      ? metrics[key].toFixed(4)
      : '—';

  const getRocPoints = (m: any): { fpr: number; tpr: number }[] => {
    if (Array.isArray(m?.roc_curve_data)) return m.roc_curve_data;
    const fprs = Array.isArray(m?.roc_curve?.fpr) ? m.roc_curve.fpr : [];
    const tprs = Array.isArray(m?.roc_curve?.tpr) ? m.roc_curve.tpr : [];
    return fprs.map((fpr: number, i: number) => ({ fpr, tpr: tprs[i] ?? 0 }));
  };

  const tfRoc = getRocPoints(tfMetrics);
  const xgbRoc = getRocPoints(xgbMetrics);
  const rfRoc = getRocPoints(rfMetrics);
  const baseRoc = xgbRoc.length ? xgbRoc : rfRoc.length ? rfRoc : tfRoc;

  const chartData = baseRoc.map((point, idx) => ({
    fpr: point.fpr,
    Transformer: tfRoc[idx]?.tpr ?? 0,
    XGBoost: xgbRoc[idx]?.tpr ?? 0,
    RandomForest: rfRoc[idx]?.tpr ?? 0,
  }));

  return (
    <div style={{ flex: 1, padding: '2.5rem 3rem 6rem', margin: '0 auto', width: '100%', display: 'flex', flexDirection: 'column', gap: '2.5rem', boxSizing: 'border-box' }}>
      
      {/* Page Header & Tabs */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1.5rem', borderBottom: '1px solid rgba(59,74,68,0.2)', paddingBottom: '1rem' }}>
        <div>
          <p style={{ fontFamily: '"Inter", sans-serif', color: '#46f1c5', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
             <span style={{ width: '0.5rem', height: '0.5rem', borderRadius: '50%', backgroundColor: '#46f1c5', display: 'inline-block' }}></span>
             CardioSense AI
          </p>
          <h1 style={{ fontFamily: '"Manrope", sans-serif', fontSize: '2.25rem', fontWeight: 800, letterSpacing: '-0.025em', color: '#ffffff', margin: 0 }}>Model Performance</h1>
        </div>
        <div style={{ display: 'flex', gap: '0.25rem', backgroundColor: '#161b2b', padding: '0.25rem', borderRadius: '0.5rem', border: '1px solid rgba(59,74,68,0.1)' }}>
           <button onClick={()=>setSplit('train')} style={{ padding: '0.5rem 1rem', fontSize: '0.875rem', fontFamily: '"Inter", sans-serif', color: split==='train'?'#fff':'#bacac2', backgroundColor: split==='train'?'#2f3445':'transparent', border: 'none', borderRadius: '0.25rem', cursor: 'pointer', transition: 'color 0.2s' }}
             onMouseOver={(e) => e.currentTarget.style.color = '#ffffff'}
             onMouseOut={(e) => e.currentTarget.style.color = '#bacac2'}
           >Training Metrics</button>
           <button onClick={()=>setSplit('test')} style={{ padding: '0.5rem 1rem', fontSize: '0.875rem', fontFamily: '"Inter", sans-serif', fontWeight: 700, color: split==='test'?'#fff':'#bacac2', backgroundColor: split==='test'?'#2f3445':'transparent', border: '1px solid rgba(59,74,68,0.2)', borderRadius: '0.25rem', boxShadow: '0px 4px 10px rgba(40,223,181,0.05)', cursor: 'pointer' }}>Test Metrics</button>
           <button onClick={()=>setSplit('cv')} style={{ padding: '0.5rem 1rem', fontSize: '0.875rem', fontFamily: '"Inter", sans-serif', color: split==='cv'?'#fff':'#bacac2', backgroundColor: split==='cv'?'#2f3445':'transparent', border: 'none', borderRadius: '0.25rem', cursor: 'pointer', transition: 'color 0.2s' }}
             onMouseOver={(e) => e.currentTarget.style.color = '#ffffff'}
             onMouseOut={(e) => e.currentTarget.style.color = '#bacac2'}
           >Cross-Validation</button>
        </div>
      </div>

      <div style={{display:'flex',justifyContent:'flex-end',gap:8,alignItems:'center'}}>
        <label style={{color:'#bacac2',fontSize:12}}>Variant</label>
        <select value={variant} onChange={e=>setVariant(e.target.value)} style={{background:'#161b2b',color:'#fff',border:'1px solid #3b4a44',borderRadius:6,padding:'8px'}}>
          <option value="none">Best by validation</option><option value="SMOTE">SMOTE</option><option value="BorderlineSMOTE">BorderlineSMOTE</option><option value="ADASYN">ADASYN</option>
        </select>
      </div>

      {/* 1. Grid of 3 Model Cards */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
        {/* Transformer (Winner) */}
        <div style={{ backgroundColor: 'rgba(22, 27, 43, 0.7)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', borderRadius: '0.75rem', borderTop: '1px solid rgba(70,241,197,0.3)', borderLeft: '1px solid rgba(70,241,197,0.3)', padding: '1.5rem', position: 'relative', boxShadow: '0px 20px 40px rgba(40,223,181,0.08)', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: 0, right: 0, width: '8rem', height: '8rem', backgroundColor: 'rgba(70,241,197,0.1)', borderRadius: '50%', filter: 'blur(32px)', marginRight: '-2.5rem', marginTop: '-2.5rem', pointerEvents: 'none' }}></div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem', position: 'relative', zIndex: 10 }}>
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', padding: '0.25rem 0.625rem', borderRadius: '0.25rem', backgroundColor: 'rgba(70,241,197,0.1)', border: '1px solid rgba(70,241,197,0.2)', color: '#46f1c5', fontFamily: '"Inter", sans-serif', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>
                 <span className="material-icons" style={{ fontSize: '14px' }}>emoji_events</span>
                 {data?.winner==='transformer'?'Winner':''}
              </div>
              <h3 style={{ fontFamily: '"Manrope", sans-serif', fontSize: '1.25rem', fontWeight: 700, color: '#ffffff', letterSpacing: '-0.025em', margin: 0 }}>Transformer</h3>
            </div>
            <span className="material-icons" style={{ color: '#46f1c5', fontSize: '1.875rem', opacity: 0.5 }}>memory</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '0.75rem', position: 'relative', zIndex: 10 }}>
            <div style={{background:'#1a2235', borderRadius:'8px', padding:'8px 12px', border:'1px solid rgba(255,255,255,0.08)'}}>
              <div style={{fontSize:'10px', color:'#8892a4', letterSpacing:'0.05em', fontFamily: '"Inter", sans-serif'}}>ACCURACY</div>
              <div style={{fontSize:'20px', fontWeight:'700', color:'#00d4aa', fontFamily: '"Manrope", sans-serif'}}>{metricValue(tfMetrics,'accuracy')}</div>
            </div>
            <div style={{background:'#1a2235', borderRadius:'8px', padding:'8px 12px', border:'1px solid rgba(255,255,255,0.08)'}}>
              <div style={{fontSize:'10px', color:'#8892a4', letterSpacing:'0.05em', fontFamily: '"Inter", sans-serif'}}>ROC-AUC</div>
              <div style={{fontSize:'20px', fontWeight:'700', color:'#00d4aa', fontFamily: '"Manrope", sans-serif'}}>{metricValue(tfMetrics,'roc_auc')}</div>
            </div>
            <div style={{background:'#1a2235', borderRadius:'8px', padding:'8px 12px', border:'1px solid rgba(255,255,255,0.08)'}}>
              <div style={{fontSize:'10px', color:'#8892a4', letterSpacing:'0.05em', fontFamily: '"Inter", sans-serif'}}>F1 SCORE</div>
              <div style={{fontSize:'20px', fontWeight:'700', color:'#00d4aa', fontFamily: '"Manrope", sans-serif'}}>{metricValue(tfMetrics,'f1')}</div>
            </div>
            <div style={{background:'#1a2235', borderRadius:'8px', padding:'8px 12px', border:'1px solid rgba(255,255,255,0.08)'}}>
              <div style={{fontSize:'10px', color:'#8892a4', letterSpacing:'0.05em', fontFamily: '"Inter", sans-serif'}}>PRECISION</div>
              <div style={{fontSize:'20px', fontWeight:'700', color:'#00d4aa', fontFamily: '"Manrope", sans-serif'}}>{metricValue(tfMetrics,'precision')}</div>
            </div>
            <div style={{background:'#1a2235', borderRadius:'8px', padding:'8px 12px', border:'1px solid rgba(255,255,255,0.08)', gridColumn: 'span 2 / span 2'}}>
              <div style={{fontSize:'10px', color:'#8892a4', letterSpacing:'0.05em', fontFamily: '"Inter", sans-serif'}}>RECALL</div>
              <div style={{fontSize:'20px', fontWeight:'700', color:'#00d4aa', fontFamily: '"Manrope", sans-serif'}}>{metricValue(tfMetrics,'recall')}</div>
            </div>
          </div>
        </div>

        {/* Random Forest */}
        <div style={{ backgroundColor: 'rgba(22, 27, 43, 0.7)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', borderRadius: '0.75rem', borderTop: '1px solid rgba(59,74,68,0.2)', borderLeft: '1px solid rgba(59,74,68,0.2)', padding: '1.5rem', position: 'relative' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
            <div>
              <div style={{ height: '1.5rem', marginBottom: '0.75rem' }}></div>
              <h3 style={{ fontFamily: '"Manrope", sans-serif', fontSize: '1.25rem', fontWeight: 700, color: '#bacac2', letterSpacing: '-0.025em', margin: 0 }}>Random Forest</h3>
            </div>
            <span className="material-icons" style={{ color: '#3b4a44', fontSize: '1.875rem' }}>park</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '0.75rem', position: 'relative', zIndex: 10 }}>
            <div style={{background:'#1a2235', borderRadius:'8px', padding:'8px 12px', border:'1px solid rgba(255,255,255,0.08)'}}>
              <div style={{fontSize:'10px', color:'#8892a4', letterSpacing:'0.05em', fontFamily: '"Inter", sans-serif'}}>ACCURACY</div>
              <div style={{fontSize:'20px', fontWeight:'700', color:'#ffffff', fontFamily: '"Manrope", sans-serif'}}>{metricValue(rfMetrics,'accuracy')}</div>
            </div>
            <div style={{background:'#1a2235', borderRadius:'8px', padding:'8px 12px', border:'1px solid rgba(255,255,255,0.08)'}}>
              <div style={{fontSize:'10px', color:'#8892a4', letterSpacing:'0.05em', fontFamily: '"Inter", sans-serif'}}>ROC-AUC</div>
              <div style={{fontSize:'20px', fontWeight:'700', color:'#ffffff', fontFamily: '"Manrope", sans-serif'}}>{metricValue(rfMetrics,'roc_auc')}</div>
            </div>
            <div style={{background:'#1a2235', borderRadius:'8px', padding:'8px 12px', border:'1px solid rgba(255,255,255,0.08)'}}>
              <div style={{fontSize:'10px', color:'#8892a4', letterSpacing:'0.05em', fontFamily: '"Inter", sans-serif'}}>F1 SCORE</div>
              <div style={{fontSize:'20px', fontWeight:'700', color:'#ffffff', fontFamily: '"Manrope", sans-serif'}}>{metricValue(rfMetrics,'f1')}</div>
            </div>
            <div style={{background:'#1a2235', borderRadius:'8px', padding:'8px 12px', border:'1px solid rgba(255,255,255,0.08)'}}>
              <div style={{fontSize:'10px', color:'#8892a4', letterSpacing:'0.05em', fontFamily: '"Inter", sans-serif'}}>PRECISION</div>
              <div style={{fontSize:'20px', fontWeight:'700', color:'#ffffff', fontFamily: '"Manrope", sans-serif'}}>{metricValue(rfMetrics,'precision')}</div>
            </div>
            <div style={{background:'#1a2235', borderRadius:'8px', padding:'8px 12px', border:'1px solid rgba(255,255,255,0.08)', gridColumn: 'span 2 / span 2'}}>
              <div style={{fontSize:'10px', color:'#8892a4', letterSpacing:'0.05em', fontFamily: '"Inter", sans-serif'}}>RECALL</div>
              <div style={{fontSize:'20px', fontWeight:'700', color:'#ffffff', fontFamily: '"Manrope", sans-serif'}}>{metricValue(rfMetrics,'recall')}</div>
            </div>
          </div>
        </div>

        {/* XGBoost */}
        <div style={{ backgroundColor: 'rgba(22, 27, 43, 0.7)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', borderRadius: '0.75rem', borderTop: '1px solid rgba(59,74,68,0.2)', borderLeft: '1px solid rgba(59,74,68,0.2)', padding: '1.5rem', position: 'relative' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
            <div>
              <div style={{ height: '1.5rem', marginBottom: '0.75rem' }}></div>
              <h3 style={{ fontFamily: '"Manrope", sans-serif', fontSize: '1.25rem', fontWeight: 700, color: '#bacac2', letterSpacing: '-0.025em', margin: 0 }}>XGBoost</h3>
            </div>
            <span className="material-icons" style={{ color: '#3b4a44', fontSize: '1.875rem' }}>account_tree</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '0.75rem', position: 'relative', zIndex: 10 }}>
            <div style={{background:'#1a2235', borderRadius:'8px', padding:'8px 12px', border:'1px solid rgba(255,255,255,0.08)'}}>
              <div style={{fontSize:'10px', color:'#8892a4', letterSpacing:'0.05em', fontFamily: '"Inter", sans-serif'}}>ACCURACY</div>
              <div style={{fontSize:'20px', fontWeight:'700', color:'#ffffff', fontFamily: '"Manrope", sans-serif'}}>{metricValue(xgbMetrics,'accuracy')}</div>
            </div>
            <div style={{background:'#1a2235', borderRadius:'8px', padding:'8px 12px', border:'1px solid rgba(255,255,255,0.08)'}}>
              <div style={{fontSize:'10px', color:'#8892a4', letterSpacing:'0.05em', fontFamily: '"Inter", sans-serif'}}>ROC-AUC</div>
              <div style={{fontSize:'20px', fontWeight:'700', color:'#ffffff', fontFamily: '"Manrope", sans-serif'}}>{metricValue(xgbMetrics,'roc_auc')}</div>
            </div>
            <div style={{background:'#1a2235', borderRadius:'8px', padding:'8px 12px', border:'1px solid rgba(255,255,255,0.08)'}}>
              <div style={{fontSize:'10px', color:'#8892a4', letterSpacing:'0.05em', fontFamily: '"Inter", sans-serif'}}>F1 SCORE</div>
              <div style={{fontSize:'20px', fontWeight:'700', color:'#ffffff', fontFamily: '"Manrope", sans-serif'}}>{metricValue(xgbMetrics,'f1')}</div>
            </div>
            <div style={{background:'#1a2235', borderRadius:'8px', padding:'8px 12px', border:'1px solid rgba(255,255,255,0.08)'}}>
              <div style={{fontSize:'10px', color:'#8892a4', letterSpacing:'0.05em', fontFamily: '"Inter", sans-serif'}}>PRECISION</div>
              <div style={{fontSize:'20px', fontWeight:'700', color:'#ffffff', fontFamily: '"Manrope", sans-serif'}}>{metricValue(xgbMetrics,'precision')}</div>
            </div>
            <div style={{background:'#1a2235', borderRadius:'8px', padding:'8px 12px', border:'1px solid rgba(255,255,255,0.08)', gridColumn: 'span 2 / span 2'}}>
              <div style={{fontSize:'10px', color:'#8892a4', letterSpacing:'0.05em', fontFamily: '"Inter", sans-serif'}}>RECALL</div>
              <div style={{fontSize:'20px', fontWeight:'700', color:'#ffffff', fontFamily: '"Manrope", sans-serif'}}>{metricValue(xgbMetrics,'recall')}</div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Performance Curves Panel using Recharts with new styling */}
      <section style={{ backgroundColor: 'rgba(22, 27, 43, 0.7)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)', borderRadius: '0.75rem', borderTop: '1px solid rgba(59,74,68,0.15)', borderLeft: '1px solid rgba(59,74,68,0.15)', padding: '2rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', gap: '1rem' }}>
          <div>
            <h2 style={{ fontFamily: '"Manrope", sans-serif', fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.025em', color: '#ffffff', margin: 0 }}>Performance Curves</h2>
            <p style={{ fontFamily: '"Inter", sans-serif', fontSize: '0.875rem', color: '#bacac2', marginTop: '0.25rem', margin: 0 }}>Receiver Operating Characteristic (ROC)</p>
          </div>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div style={{ width: '0.75rem', height: '0.125rem', backgroundColor: '#46f1c5', borderRadius: '0.25rem' }}></div>
              <span style={{ fontFamily: '"Inter", sans-serif', fontSize: '0.75rem', color: '#bacac2' }}>Transformer</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div style={{ width: '0.75rem', height: '0.125rem', backgroundColor: '#85948d', borderRadius: '0.25rem' }}></div>
              <span style={{ fontFamily: '"Inter", sans-serif', fontSize: '0.75rem', color: '#bacac2' }}>XGBoost</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div style={{ width: '0.75rem', height: '0.125rem', backgroundColor: 'rgba(133,148,141,0.5)', borderRadius: '0.25rem' }}></div>
              <span style={{ fontFamily: '"Inter", sans-serif', fontSize: '0.75rem', color: '#bacac2' }}>Random Forest</span>
            </div>
          </div>
        </div>

        <div style={{ width: '100%', height: '400px' }}>
          <ResponsiveContainer width="100%" height="100%">
             <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
               <XAxis dataKey="fpr" type="number" tick={{fill: '#85948d', fontSize: 10}} stroke="#3b4a44" domain={[0, 1]} tickCount={5} />
               <YAxis type="number" tick={{fill: '#85948d', fontSize: 10}} stroke="#3b4a44" domain={[0, 1]} tickCount={5} />
               <Tooltip 
                 contentStyle={{ backgroundColor: '#161b2b', borderColor: '#3b4a44', borderRadius: '8px', color: '#ffffff' }}
                 itemStyle={{ color: '#fff' }}
                 labelStyle={{ color: '#85948d' }}
               />
               <Line type="linear" dataKey={(val) => val.fpr} stroke="#3b4a44" strokeDasharray="5 5" strokeWidth={1} dot={false} isAnimationActive={false} legendType="none" />
               <Line type="monotone" dataKey="RandomForest" stroke="#3b4a44" strokeWidth={2} dot={false} style={{ opacity: 0.5 }} />
               <Line type="monotone" dataKey="XGBoost" stroke="#85948d" strokeWidth={2} dot={false} />
               <Line type="monotone" dataKey="Transformer" stroke="#46f1c5" strokeWidth={3} dot={false} style={{ filter: "drop-shadow(0px 0px 8px rgba(70,241,197,0.5))" }} />
             </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      {data.comparable && <p style={{margin:0,color:'#bacac2',fontSize:13}}>Models are statistically comparable on the scaffold-split test set</p>}
      <section>
        <h2 style={{fontFamily:'"Manrope", sans-serif',fontSize:'1.5rem',color:'#fff',margin:'0 0 1.5rem'}}>Confusion Matrices</h2>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(250px,1fr))',gap:'1.5rem'}}>
          {[
            ['Transformer',tfMetrics],
            ['XGBoost',xgbMetrics],
            ['Random Forest',rfMetrics],
          ].map(([label,metrics]:any)=>{
            const matrix=metrics?.confusion_matrix;
            const validMatrix=Array.isArray(matrix)&&matrix.length===2&&matrix.every((row:any)=>Array.isArray(row)&&row.length===2);
            return <div key={label} style={{backgroundColor:'rgba(47,52,69,.5)',borderRadius:12,padding:20,border:'1px solid rgba(59,74,68,.2)'}}>
              <h4 style={{textAlign:'center',color:'#00d4aa',margin:'0 0 16px'}}>{label}</h4>
              {validMatrix?<div style={{display:'grid',gridTemplateColumns:'repeat(3,minmax(0,1fr))',gap:4,textAlign:'center',fontSize:12}}>
                <div/><div>Pred 0</div><div>Pred 1</div>
                <div>Act 0</div><div>{Number(matrix[0][0]).toLocaleString()}</div><div>{Number(matrix[0][1]).toLocaleString()}</div>
                <div>Act 1</div><div>{Number(matrix[1][0]).toLocaleString()}</div><div>{Number(matrix[1][1]).toLocaleString()}</div>
              </div>:<p style={{textAlign:'center',color:'#85948d'}}>Confusion matrix unavailable</p>}
            </div>;
          })}
        </div>
      </section>

    </div>
  )
}
