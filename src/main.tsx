import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './app/App'
import DemoApp from './demo-app/App'
import './styles/global.css'

const isDemoMode = import.meta.env.VITE_DEMO_MODE === 'true'
const CurrentApp = isDemoMode ? DemoApp : App

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <CurrentApp />
  </React.StrictMode>,
)
