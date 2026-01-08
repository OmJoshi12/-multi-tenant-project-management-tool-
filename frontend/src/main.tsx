import { ApolloProvider } from '@apollo/client'
import type { ReactNode } from 'react'
import { Component, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'

import App from './App'
import { ToastProvider } from './components/Toast'
import { createApolloClient } from './lib/apollo'
import { getOrgSlug } from './lib/org'
import { applyTheme, getTheme } from './lib/theme'
import './index.css'

const rootEl = document.getElementById('root')

function escapeHtml(input: string): string {
  return input
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function showFatalOverlay(title: string, detail: unknown) {
  if (!rootEl) return
  const msg = escapeHtml(String(detail))
  rootEl.innerHTML = `
    <div style="padding:24px;font-family:ui-sans-serif,system-ui">
      <div style="font-size:18px;font-weight:700">${escapeHtml(title)}</div>
      <div style="margin-top:8px;opacity:.85">Copy/paste the error below into chat.</div>
      <pre style="margin-top:12px;padding:12px;border-radius:12px;background:rgba(0,0,0,.06);white-space:pre-wrap;overflow:auto;max-width:960px">${msg}</pre>
    </div>
  `
}

window.addEventListener('error', (e) => {
  showFatalOverlay('Unhandled error', (e as ErrorEvent).error ?? (e as ErrorEvent).message)
})

window.addEventListener('unhandledrejection', (e) => {
  showFatalOverlay('Unhandled promise rejection', (e as PromiseRejectionEvent).reason)
})

let fatalError: unknown = null
let client: ReturnType<typeof createApolloClient> | null = null

class ErrorBoundary extends Component<
  { children: ReactNode },
  { error: unknown; info?: unknown }
> {
  state: { error: unknown; info?: unknown } = { error: null }

  static getDerivedStateFromError(error: unknown) {
    return { error }
  }

  componentDidCatch(error: unknown, info: unknown) {
    this.setState({ error, info })
  }

  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: 24, fontFamily: 'ui-sans-serif, system-ui' }}>
          <div style={{ fontSize: 18, fontWeight: 700 }}>App crashed</div>
          <div style={{ marginTop: 8, opacity: 0.8 }}>
            Copy/paste this error into chat so I can fix it.
          </div>
          <pre
            style={{
              marginTop: 12,
              padding: 12,
              borderRadius: 12,
              background: 'rgba(0,0,0,0.06)',
              overflow: 'auto',
              maxWidth: 960,
              whiteSpace: 'pre-wrap',
            }}
          >
            {String(this.state.error)}
          </pre>
          {this.state.info ? (
            <pre
              style={{
                marginTop: 12,
                padding: 12,
                borderRadius: 12,
                background: 'rgba(0,0,0,0.04)',
                overflow: 'auto',
                maxWidth: 960,
                whiteSpace: 'pre-wrap',
                opacity: 0.9,
              }}
            >
              {String(this.state.info)}
            </pre>
          ) : null}
        </div>
      )
    }

    return this.props.children
  }
}

try {
  applyTheme(getTheme())
  // Initialize org slug - ensure default is set
  getOrgSlug() // This will set default if not present
  client = createApolloClient()
} catch (e) {
  fatalError = e
  showFatalOverlay('Fatal startup error', e)
}

createRoot(rootEl!).render(
  <StrictMode>
    <ErrorBoundary>
      {fatalError || !client ? (
        <div style={{ padding: 24, fontFamily: 'ui-sans-serif, system-ui' }}>
          <div style={{ fontSize: 18, fontWeight: 700 }}>Fatal startup error</div>
          <div style={{ marginTop: 8, opacity: 0.8 }}>
            The frontend crashed before the app could render.
          </div>
          <pre
            style={{
              marginTop: 12,
              padding: 12,
              borderRadius: 12,
              background: 'rgba(0,0,0,0.06)',
              overflow: 'auto',
              maxWidth: 960,
              whiteSpace: 'pre-wrap',
            }}
          >
            {String(fatalError)}
          </pre>
        </div>
      ) : (
        <ApolloProvider client={client}>
          <ToastProvider>
            <BrowserRouter>
              <App />
            </BrowserRouter>
          </ToastProvider>
        </ApolloProvider>
      )}
    </ErrorBoundary>
  </StrictMode>,
)
