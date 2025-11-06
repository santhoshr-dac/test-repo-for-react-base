import { useNavigate } from 'react-router-dom'
import { Button, SidebarTrigger } from '@/components/ui'
import { useAuth } from '@/app/providers'

export function PerseNavbar() {
  const navigate = useNavigate()
  const { logout, user } = useAuth()
  const logoUrl = import.meta.env.VITE_LOGO_URL

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav className="z-50 bg-white border-b border-gray-200 shadow-sm h-16 flex items-center">
      <div className="mx-auto px-4 w-full">
        <div className="flex justify-between items-center h-full">
          <div className="flex items-center gap-2">
            {user && <SidebarTrigger />}
            {logoUrl && (
              <img 
                src={logoUrl} 
                alt="Logo" 
                className="h-auto w-auto cursor-pointer"
                onClick={() => navigate('/')}
              />
            )}
          </div>
          {user && (
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-700 hidden sm:inline">{user.name}</span>
              <Button onClick={handleLogout} variant="outline" size="sm">
                Logout
              </Button>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}
