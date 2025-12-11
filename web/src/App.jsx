import { useState } from 'react'
import PreOpChecklist from './components/PreOpChecklist'
import './App.css'

function App() {
  return (
    <div className="app-container">
      <header className="app-header">
        <h1>CertTrack</h1>
        <p className="subtitle">Surgical Safety First</p>
      </header>
      <main>
        <PreOpChecklist />
      </main>
    </div>
  )
}

export default App
