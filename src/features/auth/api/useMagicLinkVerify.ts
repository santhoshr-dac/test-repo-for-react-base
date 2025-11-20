import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/app/providers'
import { decodeBase64, decodeJWT, signInWithMagicLink } from '@/lib/cognito'

export interface UseMagicLinkVerifyResult {
  verifyMagicLink: (encodedLink: string) => Promise<void>
  isLoading: boolean
  error: string | null
  isSuccess: boolean
}

/**
 * Custom hook to handle magic link verification and Cognito authentication
 */
export function useMagicLinkVerify(): UseMagicLinkVerifyResult {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isSuccess, setIsSuccess] = useState(false)
  const navigate = useNavigate()
  const { refreshAuth } = useAuth()

  const verifyMagicLink = useCallback(async (encodedLink: string) => {
    setIsLoading(true)
    setError(null)
    setIsSuccess(false)

    try {
      // Step 1: Decode the base64 encoded link
      const decodedLink = decodeBase64(encodedLink)
      
      // Step 2: Decode the JWT to get email and authChallenge
      const payload = decodeJWT(decodedLink)
      
      if (!payload.email || !payload.authChallenge) {
        throw new Error('Invalid magic link: missing email or authChallenge')
      }

      // Step 3: Sign in with Cognito using the authChallenge
      await signInWithMagicLink(payload.email, payload.authChallenge)
      
      // Step 4: Refresh the auth context to load the user
      await refreshAuth()
      
      setIsSuccess(true)
      
      // Redirect to home page after successful authentication
      setTimeout(() => {
        navigate('/')
      }, 1000)
      
    } catch (err) {
      console.error('Magic link verification error:', err)
      setError(
        err instanceof Error 
          ? err.message 
          : 'Failed to verify magic link. Please try again.'
      )
    } finally {
      setIsLoading(false)
    }
  }, [navigate, refreshAuth])

  return {
    verifyMagicLink,
    isLoading,
    error,
    isSuccess,
  }
}
