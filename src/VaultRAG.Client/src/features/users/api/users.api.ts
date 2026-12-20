import { http } from '../../../shared/http/client'
import type { CurrentUser } from '../types'

export function fetchCurrentUser(signal?: AbortSignal): Promise<CurrentUser> {
  return http.get<CurrentUser>('/api/users/me', { signal })
}
