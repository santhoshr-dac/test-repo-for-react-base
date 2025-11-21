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

// http://localhost:5173/auth?link=ZXlKaGJHY2lPaUpJVXpJMU5pSXNJblI1Y0NJNklrcFhWQ0o5LmV5SmxiV0ZwYkNJNkluTmhiblJvYjNOb0xuSkFaR2xuYVhSaGJHRndhUzVoYVNJc0ltRjFkR2hEYUdGc2JHVnVaMlVpT2lJNVlqZzNPV05pWmkwME9EVmhMVFEyTldZdFlUTXpNaTFsTnpSa01qVXdZVFUwWlRRaUxDSnBZWFFpT2pFM05qTTFOekl5TURoOS4zMEw0TF83aHkzN1VTZ3VwNXh4NkwwdmVZTGdDOXFmaXVVTGdzS2QzV1BZ