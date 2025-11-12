import { Suspense } from 'react'
import { RouterProvider } from 'react-router-dom'
import { AuthProvider, QueryProvider } from './providers'
import { demoRouter } from './demo-routes'
import { router } from './routes'
import { ConfirmDialogProvider } from '@/shared/components'
import { Toaster } from '@/components/ui/sonner'

// Determine which router to use based on VITE_DEMO_MODE environment variable
const isDemoMode = import.meta.env.VITE_DEMO_MODE === 'true'
const appRouter = isDemoMode ? demoRouter : router

function App() {
  return (
    <QueryProvider>
      <AuthProvider>
        <ConfirmDialogProvider>
          <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading...</div>}>
            <RouterProvider router={appRouter} />
          </Suspense>
          <Toaster position="top-center" />
        </ConfirmDialogProvider>
      </AuthProvider>
    </QueryProvider>
  )
}

export default App
