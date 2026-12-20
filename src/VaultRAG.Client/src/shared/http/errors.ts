export interface ApiErrorInit {
  readonly status: number
  readonly code: string | null
  readonly title: string
  readonly validationErrors: Readonly<Record<string, readonly string[]>>
  readonly traceId: string | null
  readonly body: unknown
}

export class ApiError extends Error {
  readonly status: number
  readonly code: string | null
  readonly title: string
  readonly validationErrors: Readonly<Record<string, readonly string[]>>
  readonly traceId: string | null
  readonly body: unknown

  constructor(init: ApiErrorInit) {
    super(init.title)
    this.name = 'ApiError'
    this.status = init.status
    this.code = init.code
    this.title = init.title
    this.validationErrors = init.validationErrors
    this.traceId = init.traceId
    this.body = init.body
  }
}

export class NetworkError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options)
    this.name = 'NetworkError'
  }
}

export interface ValidationIssue {
  readonly path: readonly PropertyKey[]
  readonly message: string
}

export class ResponseValidationError extends Error {
  readonly path: string
  readonly issues: readonly ValidationIssue[]

  constructor(path: string, issues: readonly ValidationIssue[]) {
    super(`Response from ${path} did not match its schema.`)
    this.name = 'ResponseValidationError'
    this.path = path
    this.issues = issues
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError
}

export function isNetworkError(error: unknown): error is NetworkError {
  return error instanceof NetworkError
}

export function isResponseValidationError(error: unknown): error is ResponseValidationError {
  return error instanceof ResponseValidationError
}

export function isUnauthorized(error: unknown): boolean {
  return isApiError(error) && error.status === 401
}

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError'
}

export function isReportableError(error: unknown): boolean {
  if (isAbortError(error)) {
    return false
  }

  if (isApiError(error)) {
    return error.status >= 500
  }

  return true
}
