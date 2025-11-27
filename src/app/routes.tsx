import { lazy } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { MainLayout, ProtectedRoute } from '@/shared/layout'
import { useAuth } from '@/shared/hooks'

// Lazy load pages for code splitting
const HomePage = lazy(() => import('@/app/features/home/pages/HomePage'))
const PerseLoginPage = lazy(() => import('@/shared/features/auth/pages/PerseLoginPage'))
const DashboardPage = lazy(() => import('@/app/features/home/pages/DashboardPage'))

// Demo Home route component that redirects based on auth
function DefaultPage() {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : <HomePage />
}

// Base router configuration - minimal template with home page only
export const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: <DefaultPage />,
      },
      {
        path: 'auth',
        element: <PerseLoginPage />,
      },
      {
        path: 'dashboard',
        element: (
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        ),
      },
      {
        path: '*',
        element: <Navigate to="/" replace />,
      },
    ],
  },
])