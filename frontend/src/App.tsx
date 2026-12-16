import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { MainLayout, LandingLayout } from './layouts'
import Landing from './pages/Landing'
import Predict from './pages/Predict'
import Results from './pages/Results'
import Performance from './pages/Performance'
import Smote from './pages/Smote'
import Batch from './pages/Batch'
import Viewer from './pages/Viewer'
import Interaction from './pages/Interaction'
import Dataset from './pages/Dataset'
import About from './pages/About'
import Terms from './pages/Terms'
import Privacy from './pages/Privacy'
import Docs from './pages/Docs'
import History from './pages/History'
import ErrorBoundary from './components/ErrorBoundary'
import NotFound from './pages/NotFound'

function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
      <Routes>
        <Route element={<LandingLayout />}>
          <Route path="/" element={<Navigate to="/home" />} />
          <Route path="/home" element={<Landing />} />
          <Route path="/predict" element={<Predict />} />
          <Route path="/about" element={<About />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/docs" element={<Docs />} />
        </Route>
        <Route element={<MainLayout />}>
          <Route path="/results" element={<Results />} />
          <Route path="/dashboard/performance" element={<Performance />} />
          <Route path="/dashboard/smote" element={<Smote />} />
          <Route path="/batch" element={<Batch />} />
          <Route path="/viewer" element={<Viewer />} />
          <Route path="/interaction" element={<Interaction />} />
          <Route path="/explore" element={<Dataset />} />
          <Route path="/history" element={<History />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
    </ErrorBoundary>
  )
}

export default App
