import type { CurrentUser } from '../types'

export class UnauthorizedError extends Error {
  constructor() {
    super('Unauthorized')
    this.name = 'UnauthorizedError'
  }
}

export async function fetchCurrentUser(signal?: AbortSignal): Promise<CurrentUser> {
  const response = await fetch('/api/users/me', {
    headers: { Accept: 'application/json' },
    signal,
  })

  if (response.status === 401) {
    throw new UnauthorizedError()
  }

  if (!response.ok) {
    throw new Error(`GET /api/users/me failed with ${response.status}`)
  }

  return (await response.json()) as CurrentUser
}
