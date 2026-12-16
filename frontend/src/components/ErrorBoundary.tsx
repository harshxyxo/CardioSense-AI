import React from 'react';

type ErrorBoundaryState = { hasError: boolean; error: Error | null };

export default class ErrorBoundary extends React.Component<{children:React.ReactNode},ErrorBoundaryState> {
  state: ErrorBoundaryState = {hasError:false,error:null};
  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {hasError:true,error};
  }
  render(){
    if(this.state.hasError) return <div style={{minHeight:'100vh',background:'#0a0f1e',color:'#fff',display:'grid',placeItems:'center'}}>
      <div style={{border:'1px solid rgba(59,74,68,.3)',borderRadius:12,padding:32,textAlign:'center'}}>
        <h2>Something went wrong</h2>
        {this.state.error?.message&&<p role="alert" style={{color:'#ffb4ab',maxWidth:640,overflowWrap:'anywhere'}}>{this.state.error.message}</p>}
        <div style={{display:'flex',gap:12,justifyContent:'center',marginTop:16}}>
          <button onClick={()=>location.reload()} style={{padding:'10px 16px',background:'#00d4aa',border:'none',borderRadius:6}}>Reload</button>
          <button onClick={()=>location.assign('/dashboard/performance')} style={{padding:'10px 16px',background:'transparent',border:'1px solid #00d4aa',color:'#00d4aa',borderRadius:6}}>Back to Dashboard</button>
        </div>
      </div>
    </div>;
    return this.props.children;
  }
}
