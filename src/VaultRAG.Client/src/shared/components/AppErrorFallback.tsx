import { getErrorMessage } from 'react-error-boundary'

interface AppErrorFallbackProps {
  readonly error: unknown
  readonly resetErrorBoundary: () => void
}

export function AppErrorFallback({ error, resetErrorBoundary }: AppErrorFallbackProps) {
  return (
    <main role="alert">
      <h1>Something went wrong</h1>
      <p>
        {import.meta.env.DEV
          ? getErrorMessage(error)
          : 'An unexpected error occurred. Please try again.'}
      </p>
      <button type="button" onClick={resetErrorBoundary}>
        Try again
      </button>
    </main>
  )
}
