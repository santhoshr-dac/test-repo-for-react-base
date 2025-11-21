import { lazy } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { MainLayout, ProtectedRoute } from '@/shared/layout'
import { useAuth } from './providers/AuthProvider'

// Lazy load demo pages for code splitting
const LandingPage = lazy(() => import('@/demo-app/features/landing/pages/LandingPage'))
const LoginPage = lazy(() => import('@/shared/features/auth/pages/LoginPage'))
const RegisterPage = lazy(() => import('@/shared/features/auth/pages/RegisterPage'))
const DashboardPage = lazy(() => import('@/demo-app/features/dashboard/pages/DashboardPage'))
const ManagePage = lazy(() => import('@/demo-app/features/todos/pages/ManagePage'))
const WizardPage = lazy(() => import('@/demo-app/features/wizard/pages/WizardPage'))
const MapPage = lazy(() => import('@/demo-app/features/maps-showcase/pages/MapsShowcasePage'))
const PerselibPage = lazy(() => import('@/demo-app/features/perselib-showcase/pages/PerselibShowcasePage'))

// Demo Home route component that redirects based on auth
function HomePage() {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : <LandingPage />
}

// Router configuration
export const demoRouter = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: 'login',
        element: <LoginPage />,
      },
      {
        path: 'register',
        element: <RegisterPage />,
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
        path: 'manage',
        element: (
          <ProtectedRoute>
            <ManagePage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'wizard',
        element: (
          <ProtectedRoute>
            <WizardPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'maps',
        element: (
          <ProtectedRoute>
            <MapPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'perselib',
        element: (
          <ProtectedRoute>
            <PerselibPage />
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
