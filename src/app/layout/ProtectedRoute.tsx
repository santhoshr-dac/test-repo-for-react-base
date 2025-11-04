import { Navigate } from 'react-router-dom'
import { useAuth } from '@/app/providers'
import { ReactNode } from 'react'

// Protected route component - redirects to login if not authenticated
export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return <>{children}</>
}
