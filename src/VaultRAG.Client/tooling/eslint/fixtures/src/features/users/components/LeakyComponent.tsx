import { fetchUser } from '../api/users.api'

export function LeakyComponent() {
  return <p>{typeof fetchUser}</p>
}
