import { Link } from 'react-router-dom'
import { Button } from './Button'
import { APP_NAME } from '@/shared/constants'

interface NavbarProps {
  transparent?: boolean
}

// Simple navbar component with navigation links
export function Navbar({ transparent = false }: NavbarProps) {
  const isAuthenticated = !!localStorage.getItem('auth_token')
  const logoUrl = import.meta.env.VITE_LOGO_URL

  return (
    <nav className={`px-6 ${transparent ? 'bg-transparent' : 'bg-navbar border-b'}`}>
      <div className="container mx-auto flex items-center justify-between">
        <Link to="/" className="flex items-center">
          {logoUrl ? (
            <img src={logoUrl} alt={APP_NAME} className="h-auto" />
          ) : (
            <span className="text-xl font-bold text-primary">{APP_NAME}</span>
          )}
        </Link>
        <div className="flex items-center gap-4">
          {isAuthenticated ? (
            <>
              <Link to="/dashboard">
                <Button variant="ghost">Dashboard</Button>
              </Link>
              <Link to="/manage">
                <Button variant="ghost">Manage</Button>
              </Link>
              <Button
                variant="outline"
                onClick={() => {
                  localStorage.removeItem('auth_token')
                  localStorage.removeItem('user')
                  window.location.href = '/login'
                }}
              >
                Logout
              </Button>
            </>
          ) : (
            <>
              <Link to="/login">
                <Button variant="ghost">Login</Button>
              </Link>
              <Link to="/register">
                <Button>Sign Up</Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
