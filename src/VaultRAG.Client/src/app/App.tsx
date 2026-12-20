import { ErrorBoundary } from 'react-error-boundary'
import { RouterProvider } from 'react-router'

import { AppErrorFallback } from '../shared/components/AppErrorFallback'
import { reportError } from '../shared/lib/error-reporting'
import { AppProviders } from './providers'
import { router } from './router'

export function App() {
  return (
    <ErrorBoundary
      FallbackComponent={AppErrorFallback}
      onError={(error, info) => {
        reportError(error, { source: 'render', componentStack: info.componentStack })
      }}
    >
      <AppProviders>
        <RouterProvider router={router} />
      </AppProviders>
    </ErrorBoundary>
  )
}
