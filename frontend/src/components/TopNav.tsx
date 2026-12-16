import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

export default function TopNav() {
  const loc = useLocation();
  const navigate = useNavigate();
  const [q,setQ] = useState('');
  const links = [
    ['Dashboard','/dashboard/performance'],['Molecular Analysis','/predict'],['Study History','/history'],['Documentation','/docs']
  ] as const;
  return (
    <header style={{height:64,borderBottom:'1px solid rgba(59,74,68,.2)',display:'flex',alignItems:'center',justifyContent:'space-between',padding:'0 24px',background:'#090e1e',flexShrink:0}}>
      <nav style={{display:'flex',gap:18}}>
        {links.map(([label,path]) => <Link key={path} to={path} style={{color:loc.pathname===path?'#00d4aa':'#bacac2',textDecoration:'none',fontSize:14}}>{label}</Link>)}
      </nav>
      <input value={q} onChange={e=>setQ(e.target.value)} onKeyDown={e=>{if(e.key==='Enter') navigate(`/explore?q=${encodeURIComponent(q)}`)}} placeholder="SMILES or compound ID" style={{width:220,padding:'7px 10px',border:'1px solid rgba(59,74,68,.3)',borderRadius:6,background:'#090e1e',color:'#fff'}}/>
    </header>
  );
}
