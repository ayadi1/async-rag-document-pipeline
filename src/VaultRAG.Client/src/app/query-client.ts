import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'

import {
  isApiError,
  isNetworkError,
  isReportableError,
  isResponseValidationError,
} from '../shared/http/errors'
import { reportError } from '../shared/lib/error-reporting'
import type { ReportError } from '../shared/lib/error-reporting'

const MAX_RETRIES = 2

export function shouldRetry(failureCount: number, error: unknown): boolean {
  if (failureCount >= MAX_RETRIES) {
    return false
  }

  if (isResponseValidationError(error)) {
    return false
  }

  if (isNetworkError(error)) {
    return true
  }

  if (isApiError(error)) {
    return error.status >= 500 || error.status === 408 || error.status === 429
  }

  return false
}

export interface QueryClientDependencies {
  readonly report?: ReportError
}

export function createQueryClient(dependencies: QueryClientDependencies = {}): QueryClient {
  const report = dependencies.report ?? reportError

  return new QueryClient({
    queryCache: new QueryCache({
      onError: (error, query) => {
        // fetchFailureCount is 1-based; shouldRetry takes the 0-based count.
        if (!isReportableError(error) || shouldRetry(query.state.fetchFailureCount - 1, error)) {
          return
        }

        report(error, { source: 'query' })
      },
    }),
    mutationCache: new MutationCache({
      onError: (error) => {
        if (!isReportableError(error)) {
          return
        }

        report(error, { source: 'mutation' })
      },
    }),
    defaultOptions: {
      queries: {
        retry: shouldRetry,
        refetchOnWindowFocus: false,
      },
    },
  })
}
