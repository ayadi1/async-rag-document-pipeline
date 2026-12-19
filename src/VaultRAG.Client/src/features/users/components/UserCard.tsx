import type { CurrentUser } from '../types'

interface UserCardProps {
  readonly user: CurrentUser
}

export function UserCard({ user }: UserCardProps) {
  const displayName = user.name ?? user.email ?? user.id

  return (
    <section aria-labelledby="user-name">
      <h1 id="user-name">{displayName}</h1>
      {user.email ? <p>{user.email}</p> : null}
      <ul>
        {user.roles.map((role) => (
          <li key={role}>{role}</li>
        ))}
      </ul>
    </section>
  )
}
