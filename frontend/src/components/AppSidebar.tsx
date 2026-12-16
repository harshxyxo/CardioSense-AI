import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import apiClient from '../api/client';

const items = [
  ['Overview', '/dashboard/performance', 'dashboard'],
  ['Predictive Analytics', '/predict', 'science'],
  ['Chemical Mapping', '/viewer', 'hub'],
  ['Simulations', '/dashboard/smote', 'balance'],
  ['Safety Checker', '/interaction', 'warning'],
  ['Datasets', '/explore', 'database'],
  ['Batch Screening', '/batch', 'format_list_bulleted'],
] as const;

export default function AppSidebar() {
  const loc = useLocation();
  const navigate = useNavigate();
  const [status, setStatus] = useState('Models: loading...');

  useEffect(() => {
    apiClient.get('/api/health').then(({ data }) => {
      const m = data?.models && typeof data.models === 'object' ? data.models : {};
      setStatus(`Models: RF ${m.rf ? '✓' : '✗'} XGB ${m.xgboost ? '✓' : '✗'} Transformer ${m.transformer ? '✓' : '✗'}`);
    }).catch(() => setStatus('Models: status unavailable'));
  }, []);

  const active = (path: string) => loc.pathname === path || (path === '/predict' && loc.pathname === '/predict');
  return (
    <aside style={{ width: 256, borderRight: '1px solid rgba(59,74,68,.2)', background:'#090e1c', display:'flex', flexDirection:'column', flexShrink:0, height:'100vh', boxSizing:'border-box' }}>
      <div style={{padding:'20px 24px 16px'}}>
        <div style={{display:'flex',alignItems:'center',gap:8}}>
          <div style={{width:32,height:32,borderRadius:'50%',background:'#00d4aa',color:'#00382b',display:'grid',placeItems:'center',fontWeight:'bold'}}>C</div>
          <strong>CardioSense AI</strong>
        </div>
        <div style={{fontSize:11,color:'#85948d',marginTop:8}}>{status}</div>
      </div>
      <button onClick={() => navigate('/predict')} style={{margin:'0 16px 16px',padding:'8px',border:'1px solid #00d4aa',borderRadius:4,color:'#00d4aa',background:'transparent',cursor:'pointer'}}>+ NEW ANALYSIS</button>
      <nav style={{flex:1}}>
        {items.map(([label,path,icon]) => (
          <Link key={path} to={path} style={{display:'flex',alignItems:'center',gap:10,padding:'9px 16px',textDecoration:'none',color:active(path)?'#00d4aa':'#bacac2',borderLeft:active(path)?'3px solid #00d4aa':'3px solid transparent',background:active(path)?'rgba(0,212,170,.05)':'transparent',boxSizing:'border-box'}}>
            <span className="material-icons" style={{fontSize:18}}>{icon}</span><span style={{fontSize:14}}>{label}</span>
          </Link>
        ))}
      </nav>
      <div style={{borderTop:'1px solid rgba(59,74,68,.2)',padding:16,fontSize:12}}>
        <Link to="/docs#support" style={{display:'block',color:'#85948d',textDecoration:'none',marginBottom:8}}>SUPPORT</Link>
        <Link to="/docs" style={{display:'block',color:'#85948d',textDecoration:'none'}}>DOCUMENTATION</Link>
      </div>
    </aside>
  );
}
