import { Component, StrictMode, type ErrorInfo, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

class AppErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('LoL Counter render error:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <main style={{
          minHeight: '100dvh',
          display: 'grid',
          placeItems: 'center',
          padding: 24,
          background: '#070d17',
          color: '#edf5f7',
          textAlign: 'center',
        }}>
          <section style={{
            maxWidth: 520,
            padding: 24,
            borderRadius: 18,
            border: '1px solid rgba(111,164,190,.22)',
            background: '#0d1a29',
          }}>
            <h1 style={{ marginTop: 0 }}>No se pudo mostrar la aplicación</h1>
            <p>Ocurrió un error al cargar la interfaz. Recarga la página para volver a iniciar.</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              style={{
                border: 0,
                borderRadius: 10,
                padding: '10px 16px',
                background: '#43d3c5',
                color: '#061018',
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              Recargar
            </button>
          </section>
        </main>
      )
    }
    return this.props.children
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  </StrictMode>,
)
