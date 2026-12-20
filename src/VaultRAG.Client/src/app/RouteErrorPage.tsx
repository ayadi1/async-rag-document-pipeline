import { useEffect } from 'react'
import { isRouteErrorResponse, useRouteError } from 'react-router'

import { AppErrorFallback } from '../shared/components/AppErrorFallback'
import { reportError } from '../shared/lib/error-reporting'

function reloadPage() {
  window.location.reload()
}

export function RouteErrorPage() {
  const error = useRouteError()

  useEffect(() => {
    if (isRouteErrorResponse(error) && error.status === 404) {
      return
    }

    reportError(error, { source: 'route' })
  }, [error])

  if (isRouteErrorResponse(error) && error.status === 404) {
    return (
      <main role="alert">
        <h1>Page not found</h1>
        <p>The page you requested does not exist.</p>
      </main>
    )
  }

  return <AppErrorFallback error={error} resetErrorBoundary={reloadPage} />
}
