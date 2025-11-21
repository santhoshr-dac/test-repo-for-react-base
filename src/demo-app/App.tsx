import { Suspense } from 'react'
import { RouterProvider } from 'react-router-dom'
import { AuthProvider } from './providers/AuthProvider'
import { QueryProvider } from '@/shared/providers'
import { demoRouter } from './routes'
import { ConfirmDialogProvider } from '@/shared/components'
import { Toaster } from '@/components/ui/sonner'

function DemoApp() {
  return (
    <QueryProvider>
      <AuthProvider>
        <ConfirmDialogProvider>
          <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading...</div>}>
            <RouterProvider router={demoRouter} />
          </Suspense>
          <Toaster position="top-center" />
        </ConfirmDialogProvider>
      </AuthProvider>
    </QueryProvider>
  )
}

export default DemoApp
