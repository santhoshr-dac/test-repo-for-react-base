import { ReactNode, useState, useEffect } from 'react'
import { getCurrentUser, getAuthSession, signOutUser } from '@/lib/cognito'
import { AuthContext, User } from '@/shared/providers/auth-context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const loadUser = async () => {
    try {
      const cognitoUser = await getCurrentUser()
      if (cognitoUser) {
        const session = await getAuthSession()
        const email = session?.tokens?.idToken?.payload?.email as string | undefined
        
        setUser({
          name: cognitoUser.username,
          email: email,
          userId: cognitoUser.userId,
        })
      } else {
        setUser(null)
      }
    } catch (error) {
      console.error('Error loading user:', error)
      setUser(null)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadUser()
  }, [])

  const logout = async () => {
    try {
      await signOutUser()
      setUser(null)
    } catch (error) {
      console.error('Error signing out:', error)
      throw error
    }
  }

  const refreshAuth = async () => {
    setIsLoading(true)
    await loadUser()
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        logout,
        refreshAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

