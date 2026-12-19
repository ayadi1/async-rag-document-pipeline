import { UnauthorizedError } from '../api/users.api'
import { UserCard } from '../components/UserCard'
import { useCurrentUser } from '../hooks/useCurrentUser'

export function UsersPage() {
  const { data, error, isPending } = useCurrentUser()

  if (isPending) {
    return <p>Loading…</p>
  }

  if (error instanceof UnauthorizedError) {
    return <p>You are not signed in.</p>
  }

  if (error) {
    return <p role="alert">Could not load your profile.</p>
  }

  return data ? <UserCard user={data} /> : null
}
