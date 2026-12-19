import { createBrowserRouter } from 'react-router'

import { usersRoutes } from '../features/users/routes'

export const router = createBrowserRouter([...usersRoutes])
