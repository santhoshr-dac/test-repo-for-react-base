import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '@/app/providers'
import { useUIStore } from '@/shared/store/uiStore'
import { Button } from './Button'

// Sidebar navigation component
export function Sidebar() {
  const location = useLocation()
  const { isAuthenticated, logout } = useAuth()
  const { sidebarOpen, toggleSidebar } = useUIStore()

  if (!isAuthenticated) {
    return null
  }

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/manage', label: 'Manage Todos', icon: '✓' },
  ]

  const isActive = (path: string) => location.pathname === path

  return (
    <>
      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-full bg-white border-r border-gray-200 shadow-sm transition-transform duration-300 z-40 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{ width: '250px' }}
      >
        <div className="flex flex-col h-full">
          {/* Sidebar Header */}
          <div className="p-4 border-b border-gray-200 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-800">Navigation</h2>
            <button
              onClick={toggleSidebar}
              className="p-1 hover:bg-gray-100 rounded"
              aria-label="Close sidebar"
            >
              ✕
            </button>
          </div>

          {/* Navigation Items */}
          <nav className="flex-1 p-4 space-y-2">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive(item.path)
                    ? 'bg-primary text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <span className="text-xl">{item.icon}</span>
                <span className="font-medium">{item.label}</span>
              </Link>
            ))}
          </nav>

          {/* Sidebar Footer */}
          <div className="p-4 border-t border-gray-200">
            <Button
              variant="outline"
              className="w-full"
              onClick={() => {
                logout()
                window.location.href = '/login'
              }}
            >
              Logout
            </Button>
          </div>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
          onClick={toggleSidebar}
          aria-label="Close sidebar overlay"
        />
      )}
    </>
  )
}
