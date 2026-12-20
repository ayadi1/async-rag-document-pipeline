import { describe, expect, it } from 'vitest'

import {
  ApiError,
  NetworkError,
  ResponseValidationError,
  isApiError,
  isReportableError,
  isResponseValidationError,
  isUnauthorized,
} from './errors'

function apiError(status: number): ApiError {
  return new ApiError({
    status,
    code: null,
    title: 'Request failed',
    validationErrors: {},
    traceId: null,
    body: null,
  })
}

describe('error guards', () => {
  it('recognizes API errors', () => {
    expect(isApiError(apiError(500))).toBe(true)
    expect(isApiError(new Error('boom'))).toBe(false)
  })

  it('recognizes unauthorized API errors', () => {
    expect(isUnauthorized(apiError(401))).toBe(true)
    expect(isUnauthorized(apiError(500))).toBe(false)
    expect(isUnauthorized(new Error('boom'))).toBe(false)
  })

  it('recognizes response validation errors', () => {
    expect(isResponseValidationError(new ResponseValidationError('/api/test', []))).toBe(true)
    expect(isResponseValidationError(new NetworkError('offline'))).toBe(false)
  })
})

describe('isReportableError', () => {
  it('reports server and transport failures', () => {
    expect(isReportableError(apiError(500))).toBe(true)
    expect(isReportableError(new NetworkError('offline'))).toBe(true)
    expect(isReportableError(new ResponseValidationError('/api/test', []))).toBe(true)
    expect(isReportableError(new Error('boom'))).toBe(true)
  })

  it('does not report expected client failures', () => {
    expect(isReportableError(apiError(401))).toBe(false)
    expect(isReportableError(apiError(404))).toBe(false)
    expect(isReportableError(apiError(422))).toBe(false)
  })

  it('does not report aborted requests', () => {
    expect(isReportableError(new DOMException('Aborted', 'AbortError'))).toBe(false)
  })
})
