import { lazy } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { MainLayout, ProtectedRoute } from './layout'
import { useDemoAuth } from './providers'

// Lazy load demo pages for code splitting
const DemoLandingPage = lazy(() => import('@/features/demo/demo-landing/pages/DemoLandingPage'))
const LoginPage = lazy(() => import('@/features/auth/pages/LoginPage'))
const RegisterPage = lazy(() => import('@/features/auth/pages/RegisterPage'))
const DemoDashboardPage = lazy(() => import('@/features/demo/demo-dashboard/pages/DemoDashboardPage'))
const DemoManagePage = lazy(() => import('@/features/demo/demo-todos/pages/DemoManagePage'))
const DemoWizardPage = lazy(() => import('@/features/demo/demo-wizard/pages/DemoWizardPage'))
const DemoMapPage = lazy(() => import('@/features/demo/demo-maps/pages/DemoMapPage'))
const PerselibPage = lazy(() => import('@/features/perselib/pages/PerselibPage'))

// Demo Home route component that redirects based on auth
function DemoHomePage() {
  const { isAuthenticated } = useDemoAuth()
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : <DemoLandingPage />
}

// Router configuration
export const demoRouter = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: <DemoHomePage />,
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
            <DemoDashboardPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'manage',
        element: (
          <ProtectedRoute>
            <DemoManagePage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'wizard',
        element: (
          <ProtectedRoute>
            <DemoWizardPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'maps',
        element: (
          <ProtectedRoute>
            <DemoMapPage />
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
