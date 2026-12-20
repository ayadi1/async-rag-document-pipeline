import { afterEach, describe, expect, it, vi } from 'vitest'
import { z } from 'zod'

import { http } from './client'
import { NetworkError, ResponseValidationError } from './errors'

const TEST_PATH = '/api/test'
const ENTITY_ID = '1'
const ACCEPT = 'Accept'
const JSON_CONTENT_TYPE = 'application/json'

interface FakeResponseInit {
  readonly status: number
  readonly body?: unknown
  readonly rawBody?: string
  readonly statusText?: string
}

function fakeResponse({ status, body, rawBody, statusText = '' }: FakeResponseInit): Response {
  const text = rawBody ?? (body === undefined ? '' : JSON.stringify(body))

  return {
    status,
    ok: status >= 200 && status < 300,
    statusText,
    text: () => Promise.resolve(text),
  } as Response
}

function stubFetch(response: Response) {
  const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(response)
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function stubFetchRejection(error: unknown) {
  const fetchMock = vi.fn<typeof fetch>().mockRejectedValue(error)
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function readInit(fetchMock: ReturnType<typeof stubFetch>): RequestInit | undefined {
  return fetchMock.mock.calls[0]?.[1]
}

function stubHangingFetch() {
  const fetchMock = vi.fn<typeof fetch>().mockImplementation(
    (_input, init) =>
      new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => {
          reject(new DOMException('Aborted', 'AbortError'))
        })
      }),
  )
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('http', () => {
  it('returns the parsed JSON body', async () => {
    const fetchMock = stubFetch(fakeResponse({ status: 200, body: { id: ENTITY_ID } }))

    await expect(http.get<{ id: string }>(TEST_PATH)).resolves.toEqual({ id: ENTITY_ID })

    const init = readInit(fetchMock)
    expect(init?.method).toBe('GET')
    expect(new Headers(init?.headers).get(ACCEPT)).toBe(JSON_CONTENT_TYPE)
  })

  it('validates the body with the optional schema', async () => {
    stubFetch(fakeResponse({ status: 200, body: { id: ENTITY_ID } }))
    const schema = z.object({ id: z.string() })

    await expect(http.get(TEST_PATH, { schema })).resolves.toEqual({ id: ENTITY_ID })
  })

  it('throws a response validation error when the schema does not match', async () => {
    stubFetch(fakeResponse({ status: 200, body: { id: 1 } }))
    const schema = z.object({ id: z.string() })

    await expect(http.get(TEST_PATH, { schema })).rejects.toBeInstanceOf(ResponseValidationError)
  })

  it('sends a JSON body for writes', async () => {
    const fetchMock = stubFetch(fakeResponse({ status: 201, body: { id: ENTITY_ID } }))

    await http.post(TEST_PATH, { name: 'Vault' })

    const init = readInit(fetchMock)
    expect(init?.method).toBe('POST')
    expect(init?.body).toBe('{"name":"Vault"}')
    expect(new Headers(init?.headers).get('Content-Type')).toBe(JSON_CONTENT_TYPE)
  })

  it('maps a problem details response to an API error', async () => {
    stubFetch(
      fakeResponse({
        status: 422,
        statusText: 'Unprocessable Entity',
        body: {
          title: 'Validation failed',
          code: 'document.invalid',
          traceId: 'trace-1',
          errors: { Name: ['Required'] },
        },
      }),
    )

    await expect(http.post(TEST_PATH, {})).rejects.toMatchObject({
      name: 'ApiError',
      status: 422,
      code: 'document.invalid',
      title: 'Validation failed',
      traceId: 'trace-1',
      validationErrors: { Name: ['Required'] },
    })
  })

  it('maps an empty unauthorized response to an API error', async () => {
    stubFetch(fakeResponse({ status: 401, statusText: 'Unauthorized' }))

    await expect(http.get(TEST_PATH)).rejects.toMatchObject({
      name: 'ApiError',
      status: 401,
      title: 'Unauthorized',
    })
  })

  it('wraps a fetch rejection as a network error', async () => {
    stubFetchRejection(new TypeError('offline'))

    await expect(http.get(TEST_PATH)).rejects.toBeInstanceOf(NetworkError)
  })

  it('times out a hanging request', async () => {
    stubHangingFetch()

    await expect(http.get(TEST_PATH, { timeoutMs: 1 })).rejects.toBeInstanceOf(NetworkError)
  })

  it('rethrows a caller abort', async () => {
    stubHangingFetch()
    const controller = new AbortController()

    const request = http.get(TEST_PATH, { signal: controller.signal })
    controller.abort()

    await expect(request).rejects.toMatchObject({ name: 'AbortError' })
  })

  it('throws a response validation error for invalid JSON', async () => {
    stubFetch(fakeResponse({ status: 200, rawBody: '{' }))

    await expect(http.get(TEST_PATH)).rejects.toBeInstanceOf(ResponseValidationError)
  })

  it('returns undefined for an empty response', async () => {
    stubFetch(fakeResponse({ status: 204 }))

    await expect(http.delete(TEST_PATH)).resolves.toBeUndefined()
  })
})
