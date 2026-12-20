import { createBrowserRouter } from 'react-router'

import { usersRoutes } from '../features/users/routes'
import { RouteErrorPage } from './RouteErrorPage'

export const router = createBrowserRouter([
  {
    errorElement: <RouteErrorPage />,
    children: [...usersRoutes],
  },
])
