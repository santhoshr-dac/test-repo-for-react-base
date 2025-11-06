import { Outlet } from 'react-router-dom'
import { Navbar, Sidebar } from '@/components/ui'
import { useAuth } from '@/app/providers'
import { useUIStore } from '@/shared/store/uiStore'

// Main layout wrapper with navbar
export function MainLayout() {
  const { isAuthenticated } = useAuth()
  const { sidebarOpen } = useUIStore()

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <Sidebar />
      <main
        className={`transition-all duration-300 ${
          isAuthenticated && sidebarOpen ? 'lg:ml-[250px]' : ''
        }`}
      >
        <Outlet />
      </main>
    </div>
  )
}
