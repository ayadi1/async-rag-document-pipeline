import { useQuery } from '@tanstack/react-query'

import { fetchCurrentUser, UnauthorizedError } from '../api/users.api'

export function useCurrentUser() {
  return useQuery({
    queryKey: ['users', 'me'],
    queryFn: ({ signal }) => fetchCurrentUser(signal),
    retry: (failureCount, error) => !(error instanceof UnauthorizedError) && failureCount < 2,
  })
}
