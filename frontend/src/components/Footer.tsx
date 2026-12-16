import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer style={{marginTop:'auto',width:'100%',borderTop:'1px solid rgba(59,74,68,.2)',padding:'20px 32px',display:'flex',justifyContent:'space-between',gap:24,flexWrap:'wrap',boxSizing:'border-box',color:'#85948d',fontSize:12}}>
      <div><strong style={{color:'#fff'}}>CardioSense AI</strong><div>© {new Date().getFullYear()} CardioSense AI. Academic research project.</div><div>For research use only. Not medical advice.</div></div>
      <nav style={{display:'flex',gap:24,alignItems:'center',flexWrap:'wrap'}}>
        <Link to="/terms" style={{color:'#bacac2',textDecoration:'none'}}>Terms of Service</Link>
        <Link to="/privacy" style={{color:'#bacac2',textDecoration:'none'}}>Privacy Policy</Link>
        <Link to="/about" style={{color:'#bacac2',textDecoration:'none'}}>Methodology</Link>
        <Link to="/docs" style={{color:'#bacac2',textDecoration:'none'}}>Documentation</Link>
      </nav>
    </footer>
  );
}
