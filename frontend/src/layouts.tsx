import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import AppSidebar from './components/AppSidebar';
import TopNav from './components/TopNav';
import Footer from './components/Footer';

export const MainLayout = () => {
  const location = useLocation();
  const hasPageSidebar = location.pathname === '/explore' || location.pathname === '/viewer';
  return (
    <div style={{display:'flex',width:'100vw',height:'100vh',background:'#0a0f1e',color:'#fff',fontFamily:'Inter, sans-serif',overflow:'hidden'}}>
      {!hasPageSidebar && <AppSidebar />}
      <div style={{flex:1,minWidth:0,display:'flex',flexDirection:'column',height:'100vh'}}>
        <TopNav />
        <main style={{flex:1,overflowY:'auto',overflowX:'hidden',display:'flex',flexDirection:'column'}}>
          <div style={{flex:1}}><Outlet /></div>
          <Footer />
        </main>
      </div>
    </div>
  );
};

export const LandingLayout = () => {
  const loc=useLocation();
  const nav=[['Home','/home'],['Predict','/predict'],['Dashboard','/dashboard/performance'],['About','/about'],['Documentation','/docs']] as const;
  return (
    <div style={{minHeight:'100vh',background:'#0a0f1e',color:'#fff',fontFamily:'Inter, sans-serif',display:'flex',flexDirection:'column'}}>
      <header className="sticky top-0 z-50 border-b border-[#3b4a44]/15 bg-[#0e1322]/70 shadow-[0px_20px_40px_rgba(40,223,181,0.08)] backdrop-blur-[20px]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-8 py-4">
          <Link to="/home" className="shrink-0 text-xl font-black tracking-tighter text-white">CardioSense AI</Link>
          <nav aria-label="Public navigation" className="hidden items-center gap-2 md:flex">
            {nav.map(([label,path])=>{
              const active=loc.pathname===path||(path==='/home'&&loc.pathname==='/');
              return <Link key={path} to={path} aria-current={active?'page':undefined} className={`rounded-md px-3 py-2 font-headline text-sm tracking-tight transition-all duration-200 ${active?'border-b-2 border-primary font-bold text-primary':'font-medium text-slate-400 hover:bg-[#25293a]/50 hover:text-white'}`}>{label}</Link>
            })}
          </nav>
          <Link to="/predict" className="rounded-md bg-gradient-to-br from-primary to-primary-container px-4 py-2 font-headline text-sm font-bold text-on-primary shadow-[0px_10px_20px_rgba(70,241,197,0.15)] transition-opacity hover:opacity-90">Get Started</Link>
        </div>
        <div className="absolute bottom-0 h-px w-full bg-gradient-to-b from-[#161b2b] to-transparent" />
      </header>
      <main style={{flex:1,display:'flex',flexDirection:'column'}}><div style={{flex:1}}><Outlet /></div><Footer /></main>
    </div>
  );
};
