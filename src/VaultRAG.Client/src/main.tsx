import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import { App } from './app/App'
import { reportError } from './shared/lib/error-reporting'
import './index.css'

const rootElement = document.getElementById('root')

if (!rootElement) {
  throw new Error('Root element not found.')
}

window.addEventListener('unhandledrejection', (event) => {
  reportError(event.reason, { source: 'global' })
})

createRoot(rootElement, {
  // Error boundaries report their own errors; onCaughtError would report them twice.
  onUncaughtError: (error, info) => {
    reportError(error, { source: 'global', componentStack: info.componentStack })
  },
  onRecoverableError: (error, info) => {
    reportError(error, { source: 'global', componentStack: info.componentStack })
  },
}).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
