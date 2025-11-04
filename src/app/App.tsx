import { Suspense } from 'react'
import { RouterProvider } from 'react-router-dom'
import { AuthProvider, QueryProvider } from './providers'
import { router } from './routes'

function App() {
  return (
    <QueryProvider>
      <AuthProvider>
        <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading...</div>}>
          <RouterProvider router={router} />
        </Suspense>
      </AuthProvider>
    </QueryProvider>
  )
}

export default App
