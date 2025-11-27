import { createContext, useContext, ReactNode } from 'react'
import { useLocalStorage } from '@/shared/hooks'
import { AuthContext } from '@/shared/providers/auth-context'

interface User {
  id: number
  name: string
  email: string
}

interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  logout: () => void
  isAuthenticated: boolean
}

const DemoAuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useLocalStorage<User | null>('demo_user', null)
  const [token, setToken] = useLocalStorage<string | null>('demo_auth_token', null)

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const login = async (email: string) => {
    // Mock authentication - JSONPlaceholder doesn't have auth
    // In production, this would call your auth API
    const mockUser = {
      id: 1,
      name: 'Demo User',
      email: email,
    }
    const mockToken = 'mock-jwt-token-' + Date.now()
    
    setUser(mockUser)
    setToken(mockToken)
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const register = async (name: string, email: string) => {
    // Mock registration
    const mockUser = {
      id: Math.floor(Math.random() * 1000),
      name,
      email,
    }
    const mockToken = 'mock-jwt-token-' + Date.now()
    
    setUser(mockUser)
    setToken(mockToken)
  }

  const logout = () => {
    setUser(null)
    setToken(null)
  }

  const authContextValue = {
    user: user ? { name: user.name, email: user.email, userId: String(user.id) } : null,
    isAuthenticated: !!user && !!token,
    isLoading: false,
    logout: async () => { logout() },
    refreshAuth: async () => {}
  }

  return (
    <DemoAuthContext.Provider
      value={{
        user,
        login,
        register,
        logout,
        isAuthenticated: !!user && !!token,
      }}
    >
      <AuthContext.Provider value={authContextValue}>
        {children}
      </AuthContext.Provider>
    </DemoAuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(DemoAuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
