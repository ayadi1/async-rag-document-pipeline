import type { User } from '../types'
import { UserCard } from '../components/UserCard'
import { format } from '../../../shared/lib/format'

export function ValidPage({ user }: { user: User }) {
  return <UserCard user={user} title={format(user.name)} />
}
