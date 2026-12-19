import type { User } from '../types'

interface UserCardProps {
  readonly user: User
  readonly title: string
}

export function UserCard({ title }: UserCardProps) {
  return <p>{title}</p>
}
