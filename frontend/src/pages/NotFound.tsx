import React from 'react';import{Link}from'react-router-dom';
export default function NotFound(){return<div style={{minHeight:'100vh',background:'#0a0f1e',color:'#fff',display:'grid',placeItems:'center'}}><div><h1>Page not found</h1><Link style={{color:'#00d4aa'}} to="/dashboard/performance">Back to Dashboard</Link></div></div>}
