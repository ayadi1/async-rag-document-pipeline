import { describe, expect, it, vi } from 'vitest'

import { ApiError, NetworkError, ResponseValidationError } from '../shared/http/errors'
import type { ReportError } from '../shared/lib/error-reporting'
import { createQueryClient, shouldRetry } from './query-client'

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

describe('shouldRetry', () => {
  it('retries transport and server failures up to the limit', () => {
    expect(shouldRetry(0, new NetworkError('offline'))).toBe(true)
    expect(shouldRetry(1, apiError(500))).toBe(true)
    expect(shouldRetry(1, apiError(408))).toBe(true)
    expect(shouldRetry(1, apiError(429))).toBe(true)
    expect(shouldRetry(2, apiError(500))).toBe(false)
  })

  it('does not retry expected or contract failures', () => {
    expect(shouldRetry(0, apiError(401))).toBe(false)
    expect(shouldRetry(0, apiError(422))).toBe(false)
    expect(shouldRetry(0, new ResponseValidationError('/api/test', []))).toBe(false)
    expect(shouldRetry(0, new Error('boom'))).toBe(false)
  })
})

describe('query client error reporting', () => {
  it('installs the retry policy as the query default', () => {
    const client = createQueryClient()

    expect(client.getDefaultOptions().queries?.retry).toBe(shouldRetry)
  })

  it('reports a retried server failure once', async () => {
    const report = vi.fn<ReportError>()
    const client = createQueryClient({ report })
    let calls = 0
    const queryFn = () => {
      calls += 1
      return Promise.reject(apiError(500))
    }

    await expect(
      client.query({ queryKey: ['retried'], queryFn, retry: shouldRetry, retryDelay: 0 }),
    ).rejects.toBeInstanceOf(ApiError)

    expect(calls).toBe(3)
    expect(report).toHaveBeenCalledTimes(1)
    expect(report.mock.calls[0]?.[1]).toEqual({ source: 'query' })
  })

  it('does not retry or report an expected client failure', async () => {
    const report = vi.fn<ReportError>()
    const client = createQueryClient({ report })
    let calls = 0
    const queryFn = () => {
      calls += 1
      return Promise.reject(apiError(401))
    }

    await expect(
      client.query({ queryKey: ['unauthorized'], queryFn, retry: shouldRetry, retryDelay: 0 }),
    ).rejects.toBeInstanceOf(ApiError)

    expect(calls).toBe(1)
    expect(report).not.toHaveBeenCalled()
  })

  it('reports a contract failure without retrying it', async () => {
    const report = vi.fn<ReportError>()
    const client = createQueryClient({ report })
    let calls = 0
    const queryFn = () => {
      calls += 1
      return Promise.reject(new ResponseValidationError('/api/test', []))
    }

    await expect(
      client.query({ queryKey: ['invalid'], queryFn, retry: shouldRetry, retryDelay: 0 }),
    ).rejects.toBeInstanceOf(ResponseValidationError)

    expect(calls).toBe(1)
    expect(report).toHaveBeenCalledTimes(1)
  })
})
