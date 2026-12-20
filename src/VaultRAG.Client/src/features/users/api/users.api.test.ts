import { afterEach, describe, expect, it, vi } from 'vitest'

import { ApiError } from '../../../shared/http/errors'
import { fetchCurrentUser } from './users.api'

const USERS_ME_PATH = '/api/users/me'
const CURRENT_USER = { id: 'user-1', email: 'ada@example.com', name: 'Ada', roles: ['user'] }

function fakeResponse(status: number, body?: unknown): Response {
  return {
    status,
    ok: status >= 200 && status < 300,
    statusText: '',
    text: () => Promise.resolve(body === undefined ? '' : JSON.stringify(body)),
  } as Response
}

function stubFetch(response: Response) {
  const fetchMock = vi.fn().mockResolvedValue(response)
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('fetchCurrentUser', () => {
  it('requests the current user', async () => {
    const fetchMock = stubFetch(fakeResponse(200, CURRENT_USER))

    await expect(fetchCurrentUser()).resolves.toEqual(CURRENT_USER)

    expect(fetchMock).toHaveBeenCalledWith(
      USERS_ME_PATH,
      expect.objectContaining({ method: 'GET' }),
    )
  })

  it('throws an API error when the user is unauthorized', async () => {
    stubFetch(fakeResponse(401))

    await expect(fetchCurrentUser()).rejects.toBeInstanceOf(ApiError)
  })
})
