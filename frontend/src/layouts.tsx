import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import AppSidebar from './components/AppSidebar';
import TopNav from './components/TopNav';
import Footer from './components/Footer';

export const MainLayout = () => (
  <div style={{display:'flex',width:'100vw',height:'100vh',background:'#0a0f1e',color:'#fff',fontFamily:'Inter, sans-serif',overflow:'hidden'}}>
    <AppSidebar />
    <div style={{flex:1,minWidth:0,display:'flex',flexDirection:'column',height:'100vh'}}>
      <TopNav />
      <main style={{flex:1,overflowY:'auto',overflowX:'hidden',display:'flex',flexDirection:'column'}}>
        <div style={{flex:1}}><Outlet /></div>
        <Footer />
      </main>
    </div>
  </div>
);

export const LandingLayout = () => {
  const loc=useLocation();
  const nav=[['Home','/home'],['Predict','/predict'],['Dashboard','/dashboard/performance'],['About','/about'],['Documentation','/docs']] as const;
  return (
    <div style={{minHeight:'100vh',background:'#0a0f1e',color:'#fff',fontFamily:'Inter, sans-serif',display:'flex',flexDirection:'column'}}>
      <header style={{height:64,display:'flex',alignItems:'center',justifyContent:'space-between',padding:'0 32px',borderBottom:'1px solid rgba(59,74,68,.2)',position:'sticky',top:0,zIndex:50,background:'rgba(10,15,30,.96)',boxSizing:'border-box'}}>
        <Link to="/home" style={{display:'flex',alignItems:'center',gap:8,color:'#fff',textDecoration:'none',fontWeight:700}}>
          <span style={{width:32,height:32,borderRadius:'50%',background:'#00d4aa',color:'#00382b',display:'grid',placeItems:'center'}}>C</span>CardioSense AI
        </Link>
        <nav style={{display:'flex',gap:20,alignItems:'center'}}>
          {nav.map(([label,path])=><Link key={path} to={path} style={{color:loc.pathname===path?'#00d4aa':'#bacac2',textDecoration:'none',fontSize:14}}>{label}</Link>)}
          <Link to="/predict" style={{padding:'9px 16px',borderRadius:6,background:'#00d4aa',color:'#00382b',textDecoration:'none',fontWeight:700}}>Get Started</Link>
        </nav>
      </header>
      <main style={{flex:1,display:'flex',flexDirection:'column'}}><div style={{flex:1}}><Outlet /></div><Footer /></main>
    </div>
  );
};
