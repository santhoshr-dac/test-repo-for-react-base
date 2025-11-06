import { Outlet } from 'react-router-dom'
import { PerseNavbar } from '@/shared/components'

// Main layout wrapper with navbar
export function MainLayout() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-gray-50">
      <header>
        <PerseNavbar />
      </header>
      <main className="flex-1 overflow-auto p-4">
        <Outlet />
      </main>
    </div>
  )
}
