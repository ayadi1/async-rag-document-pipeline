export interface CurrentUser {
  id: string
  email: string | null
  name: string | null
  roles: string[]
}
