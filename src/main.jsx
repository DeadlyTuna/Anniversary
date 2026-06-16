import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// Note: StrictMode intentionally omitted — it double-mounts effects in dev,
// which makes the Three.js components spin up WebGL contexts twice and can
// exhaust the GPU context limit on some machines (blank page).
ReactDOM.createRoot(document.getElementById('root')).render(<App />)
