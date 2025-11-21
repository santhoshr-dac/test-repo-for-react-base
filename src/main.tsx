import React from 'react'
import ReactDOM from 'react-dom/client'
import './styles/global.css'

// Dynamic app loading based on demo mode
async function loadApp() {
  if (import.meta.env.VITE_DEMO_MODE === 'true') {
    const { default: DemoApp } = await import('./demo-app/App')
    return DemoApp
  } else {
    const { default: App } = await import('./app/App')
    return App
  }
}

async function renderApp() {
  try {
    const AppComponent = await loadApp()
    
    ReactDOM.createRoot(document.getElementById('root')!).render(
      <React.StrictMode>
        <AppComponent />
      </React.StrictMode>,
    )
  } catch (error) {
    console.error('Failed to load app:', error)
    // Fallback: show a basic error message
    ReactDOM.createRoot(document.getElementById('root')!).render(
      <div>Failed to load application. Please refresh the page.</div>
    )
  }
}

// Start the app
renderApp()
