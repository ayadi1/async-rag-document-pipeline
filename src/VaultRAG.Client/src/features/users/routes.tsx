import type { RouteObject } from 'react-router'

import { UsersPage } from './pages/UsersPage'

export const usersRoutes: RouteObject[] = [
  {
    path: '/',
    element: <UsersPage />,
  },
]
