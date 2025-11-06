import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui'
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
    <nav className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
      <div className="mx-auto px-6">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            {logoUrl && (
              <img 
                src={logoUrl} 
                alt="Logo" 
                className="h-auto w-auto"
              />
            )}
          </div>
          {user && (
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-700">{user.name}</span>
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
