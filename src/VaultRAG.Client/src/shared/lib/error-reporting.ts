import { isReportableError } from '../http/errors'

export type ErrorSource = 'render' | 'route' | 'query' | 'mutation' | 'global'

export interface ErrorContext {
  readonly source: ErrorSource
  readonly componentStack?: string | null
}

export type ReportError = (error: unknown, context: ErrorContext) => void

export function reportError(error: unknown, context: ErrorContext): void {
  if (!isReportableError(error) || !import.meta.env.DEV) {
    return
  }

  console.error(`[${context.source}]`, error, context)
}
