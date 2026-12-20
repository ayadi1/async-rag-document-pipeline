import { useQuery } from '@tanstack/react-query'

import { fetchCurrentUser } from '../api/users.api'

export function useCurrentUser() {
  return useQuery({
    queryKey: ['users', 'me'],
    queryFn: ({ signal }) => fetchCurrentUser(signal),
  })
}
