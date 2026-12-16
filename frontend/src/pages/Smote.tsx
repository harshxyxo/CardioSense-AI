import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { PieChart, Pie, Cell, ScatterChart, Scatter, XAxis, YAxis, ZAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { Link, useNavigate } from 'react-router-dom'
import apiClient from '../api/client'

export default function Smote() {
  const navigate=useNavigate();
  const [data, setData] = useState<any>(null);
  const [method, setMethod] = useState<'SMOTE' | 'BorderlineSMOTE' | 'ADASYN'>('SMOTE');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setErrorMsg(null);
    apiClient
      .get('/api/smote-data', { params: { method } })
      .then((res) => setData(res.data))
      .catch((err) => setErrorMsg(err.message || 'Failed to load SMOTE data'));
  }, [method]);

  if (errorMsg) return <div style={{ padding: '2rem', color: '#ffb4ab', fontFamily: '"Inter", sans-serif' }}>{errorMsg}</div>;
  if (!data) return <div style={{ padding: '2rem', color: '#bacac2', fontFamily: '"Inter", sans-serif' }}>Loading balancing data...</div>;

  const before = data?.before_counts ?? data?.before ?? {};
  const after = data?.after_counts ?? data?.after ?? {};
  const minorityClass = data?.minority_class || 'safe';
  const majorityClass = data?.majority_class || 'toxic';

  const beforeToxic = Number(before?.toxic ?? 0);
  const beforeSafe = Number(before?.safe ?? 0);
  const beforeTotal = Number(before?.total ?? (beforeToxic + beforeSafe));
  const beforeToxicPct = before?.toxic_pct ?? (beforeTotal > 0 ? ((beforeToxic / beforeTotal) * 100).toFixed(1) : '0.0');

  const afterToxic = Number(after?.toxic ?? after?.toxic_augmented ?? 0);
  const afterSafe = Number(after?.safe ?? 0);
  const afterTotal = Number(after?.total ?? (afterToxic + afterSafe));
  const afterPct = after?.pct ?? (afterTotal > 0 ? ((afterToxic / afterTotal) * 100).toFixed(1) : '0.0');
  const afterMinority = minorityClass === 'safe' ? afterSafe : afterToxic;
  const afterMajority = minorityClass === 'toxic' ? afterSafe : afterToxic;

  const toScatter = (arr: any) =>
    Array.isArray(arr)
      ? arr.map((pt: any) => (Array.isArray(pt) ? { x: Number(pt[0] ?? 0), y: Number(pt[1] ?? 0) } : { x: Number(pt?.x ?? 0), y: Number(pt?.y ?? 0) }))
      : [];

  const safeData = toScatter(data?.original_safe);
  const toxicData = toScatter(data?.original_toxic);
  const synthData = toScatter(data?.synthetic_safe ?? data?.synthetic_toxic);

  const dataBefore = [
    { name: 'Toxic', value: beforeToxic },
    { name: 'Safe', value: beforeSafe }
  ];

  const dataAfter = [
    { name: `${minorityClass.charAt(0).toUpperCase()+minorityClass.slice(1)} (Augmented)`, value: afterMinority },
    { name: `${majorityClass.charAt(0).toUpperCase()+majorityClass.slice(1)}`, value: afterMajority }
  ];

  const renderCustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div style={{ backgroundColor: '#2f3445', border: '1px solid rgba(59,74,68,0.3)', padding: '0.5rem', borderRadius: '0.25rem', fontSize: '0.75rem', zIndex: 50 }}>
           <p style={{ color: '#ffffff', margin: 0 }}>{payload[0].name}</p>
           <p style={{ color: '#bacac2', margin: 0 }}>Count: {payload[0].value.toLocaleString()}</p>
        </div>
      );
    }
    return null;
  };

  const scatterTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div style={{ backgroundColor: '#2f3445', border: '1px solid rgba(59,74,68,0.3)', padding: '0.5rem', borderRadius: '0.25rem', fontSize: '0.75rem', color: '#ffffff', zIndex: 50 }}>
           [{payload[0].value.toFixed(2)}, {payload[1].value.toFixed(2)}]
        </div>
      );
    }
    return null;
  };



  return (
    <div style={{ flex: 1, padding: '2.5rem 3rem 6rem', margin: '0 auto', maxWidth: '80rem', width: '100%', display: 'flex', flexDirection: 'column', gap: '2.5rem', boxSizing: 'border-box' }}>
      
      <header style={{ marginBottom: '1.5rem', borderBottom: '1px solid rgba(59,74,68,0.2)', paddingBottom: '1rem' }}>
        <h1 style={{ fontFamily: '"Manrope", sans-serif', fontSize: '2.25rem', fontWeight: 800, letterSpacing: '-0.025em', color: '#ffffff', marginBottom: '0.5rem', margin: '0 0 0.5rem 0' }}>Synthetic Minority Over-sampling</h1>
        <p style={{ color: '#bacac2', maxWidth: '42rem', fontSize: '1.125rem', fontFamily: '"Inter", sans-serif', margin: 0 }}>Balancing cardiovascular toxicity datasets to mitigate predictive model bias.</p>
      </header>

      {/* Dashboard Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, minmax(0, 1fr))', gap: '2rem', alignItems: 'flex-start' }}>
        
        {/* Left Panel: Before SMOTE */}
        <div style={{ gridColumn: 'span 3 / span 3', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ backgroundColor: 'rgba(22, 27, 43, 0.7)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', borderRadius: '0.75rem', padding: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.05)', borderLeft: '1px solid rgba(255,255,255,0.05)', boxShadow: '0px 20px 40px rgba(0,0,0,0.2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <h2 style={{ fontFamily: '"Manrope", sans-serif', fontSize: '1.125rem', fontWeight: 600, color: '#ffffff', margin: 0 }}>Before SMOTE</h2>
              <span style={{ padding: '0.25rem 0.625rem', borderRadius: '9999px', backgroundColor: '#2f3445', fontSize: '0.75rem', fontWeight: 500, color: '#85948d' }}>Imbalanced</span>
            </div>
            
            {/* Recharts Pie Chart wrapping donut style */}
            <div style={{ position: 'relative', width: '12rem', height: '12rem', margin: '0 auto 2rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
               <ResponsiveContainer width="100%" height="100%">
                 <PieChart>
                   <Pie data={dataBefore} innerRadius={60} outerRadius={80} paddingAngle={2} dataKey="value" stroke="none">
                     <Cell fill="#ffb4ab" />
                     <Cell fill="#2b3040" />
                   </Pie>
                   <Tooltip content={renderCustomTooltip} />
                 </PieChart>
               </ResponsiveContainer>
               <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', pointerEvents: 'none' }}>
                 <span style={{ fontSize: '1.5rem', fontWeight: 700, fontFamily: '"Manrope", sans-serif', color: '#ffffff' }}>{beforeToxicPct}%</span>
                 <span style={{ fontSize: '0.75rem', color: '#ffb4ab', fontWeight: 500 }}>Toxic</span>
               </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', borderRadius: '0.5rem', backgroundColor: 'rgba(47, 52, 69, 0.5)', border: '1px solid rgba(59,74,68,0.1)' }}>
                <span style={{ fontSize: '0.875rem', color: '#bacac2' }}>Total Samples</span>
                <span style={{ fontFamily: '"Manrope", sans-serif', fontWeight: 600, color: '#ffffff' }}>{beforeTotal.toLocaleString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', borderRadius: '0.5rem', backgroundColor: 'rgba(47, 52, 69, 0.5)', border: '1px solid rgba(59,74,68,0.1)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ width: '0.5rem', height: '0.5rem', borderRadius: '50%', backgroundColor: '#e2e2e9' }}></div>
                  <span style={{ fontSize: '0.875rem', color: '#bacac2' }}>Safe</span>
                </div>
                <span style={{ fontFamily: '"Manrope", sans-serif', fontWeight: 600, color: '#ffffff' }}>{beforeSafe.toLocaleString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', borderRadius: '0.5rem', backgroundColor: 'rgba(47, 52, 69, 0.5)', border: '1px solid rgba(59,74,68,0.1)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ width: '0.5rem', height: '0.5rem', borderRadius: '50%', backgroundColor: '#ffb4ab' }}></div>
                  <span style={{ fontSize: '0.875rem', color: '#bacac2' }}>Toxic</span>
                </div>
                <span style={{ fontFamily: '"Manrope", sans-serif', fontWeight: 600, color: '#ffb4ab' }}>{beforeToxic.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Center Panel: PCA Scatter Plot */}
        <div style={{ gridColumn: 'span 6 / span 6', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ backgroundColor: 'rgba(22, 27, 43, 0.7)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', borderTop: '1px solid rgba(255,255,255,0.05)', borderLeft: '1px solid rgba(255,255,255,0.05)', boxShadow: '0px 20px 40px rgba(0,0,0,0.2)', borderRadius: '0.75rem', padding: '1.5rem', height: '100%', display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}>
            {/* Controls Overlay */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', position: 'relative', zIndex: 10 }}>
              <h2 style={{ fontFamily: '"Manrope", sans-serif', fontSize: '1.125rem', fontWeight: 600, color: '#ffffff', margin: 0 }}>2D PCA Reduction</h2>
              <div style={{ display: 'flex', padding: '0.25rem', backgroundColor: '#2f3445', borderRadius: '0.5rem', border: '1px solid rgba(59,74,68,0.2)' }}>
                <button onClick={()=>setMethod('SMOTE')} style={{ padding: '0.375rem 1rem', borderRadius: '0.375rem', backgroundColor: method==='SMOTE'?'rgba(70,241,197,0.1)':'transparent', color: method==='SMOTE'?'#46f1c5':'#bacac2', fontSize: '0.875rem', fontWeight: 500, border: 'none',cursor:'pointer' }}>SMOTE</button>
                <button onClick={()=>setMethod('BorderlineSMOTE')} style={{ padding: '0.375rem 1rem', borderRadius: '0.375rem', backgroundColor: method==='BorderlineSMOTE'?'rgba(70,241,197,0.1)':'transparent', color: method==='BorderlineSMOTE'?'#46f1c5':'#bacac2', fontSize: '0.875rem', fontWeight: 500, border: 'none',cursor:'pointer' }}>Borderline</button>
                <button onClick={()=>setMethod('ADASYN')} style={{ padding: '0.375rem 1rem', borderRadius: '0.375rem', backgroundColor: method==='ADASYN'?'rgba(70,241,197,0.1)':'transparent', color: method==='ADASYN'?'#46f1c5':'#bacac2', fontSize: '0.875rem', fontWeight: 500, border: 'none',cursor:'pointer' }}>ADASYN</button>
              </div>
            </div>
            
            {/* Recharts Scatter Plot */}
            <div style={{ flex: 1, position: 'relative', minHeight: '400px', border: '1px solid rgba(59,74,68,0.1)', borderRadius: '0.5rem', backgroundColor: 'rgba(9, 14, 28, 0.5)', marginTop: '1rem', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0.5rem' }}>
              <ResponsiveContainer width="100%" height={280}>
                <ScatterChart margin={{top:10,right:10,bottom:30,left:10}}>
                  <XAxis type="number" dataKey="x" name="PC1" domain={['auto','auto']} tickFormatter={(v)=>Number(v).toFixed(2)} label={{value:'Principal Component 1',position:'insideBottom',offset:-15,fill:'#8892a4',fontSize:11}} tick={{fill:'#8892a4',fontSize:10}} />
                  <YAxis type="number" dataKey="y" name="PC2" domain={['auto','auto']} tickFormatter={(v)=>Number(v).toFixed(2)} label={{value:'Principal Component 2',angle:-90,position:'insideLeft',fill:'#8892a4',fontSize:11}} tick={{fill:'#8892a4',fontSize:10}} />
                  <ZAxis range={[20,20]} />
                  <Tooltip cursor={{strokeDasharray:'3 3'}} />
                  <Scatter name="Original Safe" data={safeData} fill="#4a9eff" opacity={0.7} />
                  <Scatter name="Original Toxic" data={toxicData} fill="#ff4757" opacity={0.9} />
                  <Scatter name={`Synthetic ${minorityClass.charAt(0).toUpperCase()+minorityClass.slice(1)}`} data={synthData} fill="#ffa502" opacity={0.8} fillOpacity={0.5} />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
            
            {/* Legend */}
            <div style={{ display: 'flex', gap: '1.5rem', marginTop: '1.5rem', justifyContent: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <div style={{ width: '0.625rem', height: '0.625rem', borderRadius: '50%', backgroundColor: '#e2e2e9' }}></div>
                <span style={{ fontSize: '0.75rem', color: '#bacac2', fontWeight: 500 }}>Original Safe</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <div style={{ width: '0.625rem', height: '0.625rem', borderRadius: '50%', backgroundColor: '#ffb4ab' }}></div>
                <span style={{ fontSize: '0.75rem', color: '#bacac2', fontWeight: 500 }}>Original Toxic</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <div style={{ width: '0.625rem', height: '0.625rem', borderRadius: '50%', border: '2px solid #46f1c5', backgroundColor: 'transparent' }}></div>
                <span style={{ fontSize: '0.75rem', color: '#bacac2', fontWeight: 500 }}>Synthetic {minorityClass.charAt(0).toUpperCase()+minorityClass.slice(1)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel: After SMOTE */}
        <div style={{ gridColumn: 'span 3 / span 3', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ backgroundColor: 'rgba(22, 27, 43, 0.7)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', borderRadius: '0.75rem', padding: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.05)', borderLeft: '1px solid rgba(255,255,255,0.05)', position: 'relative', overflow: 'hidden', boxShadow: '0px 20px 40px rgba(40,223,181,0.05)' }}>
            {/* Subtle gradient glow */}
            <div style={{ position: 'absolute', top: '-6rem', right: '-6rem', width: '12rem', height: '12rem', backgroundColor: 'rgba(70,241,197,0.1)', borderRadius: '50%', filter: 'blur(48px)', pointerEvents: 'none' }}></div>
            
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', position: 'relative', zIndex: 10 }}>
              <h2 style={{ fontFamily: '"Manrope", sans-serif', fontSize: '1.125rem', fontWeight: 600, color: '#46f1c5', margin: 0 }}>After SMOTE</h2>
              <span style={{ padding: '0.25rem 0.625rem', borderRadius: '9999px', backgroundColor: 'rgba(70,241,197,0.1)', color: '#46f1c5', border: '1px solid rgba(70,241,197,0.2)', fontSize: '0.75rem', fontWeight: 500 }}>Balanced</span>
            </div>
            
            {/* Recharts Pie Chart */}
            <div style={{ position: 'relative', width: '12rem', height: '12rem', margin: '0 auto 2rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
               <ResponsiveContainer width="100%" height="100%">
                 <PieChart style={{ filter: "drop-shadow(0px 0px 15px rgba(70,241,197,0.2))" }}>
                   <Pie data={dataAfter} innerRadius={60} outerRadius={80} paddingAngle={2} dataKey="value" stroke="none">
                     <Cell fill="#46f1c5" />
                     <Cell fill="#2b3040" />
                   </Pie>
                   <Tooltip content={renderCustomTooltip} />
                 </PieChart>
               </ResponsiveContainer>
               <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', pointerEvents: 'none' }}>
                 <span style={{ fontSize: '1.5rem', fontWeight: 700, fontFamily: '"Manrope", sans-serif', color: '#46f1c5' }}>{afterPct}%</span>
                 <span style={{ fontSize: '0.75rem', color: '#00d4aa', fontWeight: 500 }}>Distribution</span>
               </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', position: 'relative', zIndex: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', borderRadius: '0.5rem', backgroundColor: 'rgba(47, 52, 69, 0.8)', border: '1px solid rgba(70,241,197,0.2)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.05)' }}>
                <span style={{ fontSize: '0.875rem', color: '#bacac2' }}>Total Samples</span>
                <span style={{ fontFamily: '"Manrope", sans-serif', fontWeight: 600, color: '#ffffff' }}>{afterTotal.toLocaleString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', borderRadius: '0.5rem', backgroundColor: 'rgba(47, 52, 69, 0.8)', border: '1px solid rgba(59,74,68,0.2)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ width: '0.5rem', height: '0.5rem', borderRadius: '50%', backgroundColor: '#e2e2e9' }}></div>
                  <span style={{ fontSize: '0.875rem', color: '#bacac2' }}>Safe</span>
                </div>
                <span style={{ fontFamily: '"Manrope", sans-serif', fontWeight: 600, color: '#ffffff' }}>{afterSafe.toLocaleString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid rgba(70,241,197,0.2)', backgroundImage: 'linear-gradient(to right, rgba(47,52,69,0.8), rgba(70,241,197,0.05))' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ width: '0.5rem', height: '0.5rem', borderRadius: '50%', backgroundColor: '#46f1c5', boxShadow: '0 0 8px rgba(70,241,197,0.8)' }}></div>
                  <span style={{ fontSize: '0.875rem', color: '#46f1c5' }}>{minorityClass.charAt(0).toUpperCase()+minorityClass.slice(1)} (Augmented)</span>
                </div>
                <span style={{ fontFamily: '"Manrope", sans-serif', fontWeight: 600, color: '#46f1c5' }}>{afterToxic.toLocaleString()}</span>
              </div>
            </div>
          </div>
          
          {/* Action Card */}
          <Link to={`/dashboard/performance?variant=${encodeURIComponent(method)}`} style={{ textDecoration: 'none' }}>
            <div style={{ backgroundColor: 'rgba(22, 27, 43, 0.7)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', borderRadius: '0.75rem', padding: '1.25rem', borderTop: '1px solid rgba(255,255,255,0.05)', borderLeft: '1px solid rgba(255,255,255,0.05)', border: '1px solid rgba(59,74,68,0.3)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', marginTop: '1.5rem', transition: 'background-color 0.2s', boxSizing: 'border-box' }}
               onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#25293a'}
               onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'rgba(22, 27, 43, 0.7)'}
            >
              <div>
                <h3 style={{ fontFamily: '"Manrope", sans-serif', fontSize: '0.875rem', fontWeight: 600, color: '#ffffff', margin: 0 }}>Apply Model Training</h3>
                <p style={{ fontSize: '0.75rem', color: '#85948d', marginTop: '0.25rem', margin: '0.25rem 0 0 0' }}>Use balanced dataset</p>
              </div>
              <span className="material-icons" style={{ color: '#85948d', transition: 'color 0.2s, transform 0.2s' }}>arrow_forward</span>
            </div>
          </Link>
          
        </div>
      </div>
    </div>
  )
}
