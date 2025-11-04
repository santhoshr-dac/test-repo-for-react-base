import { Outlet } from 'react-router-dom'
import { Navbar } from '@/components/ui'

// Main layout wrapper with navbar
export function MainLayout() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main>
        <Outlet />
      </main>
    </div>
  )
}
