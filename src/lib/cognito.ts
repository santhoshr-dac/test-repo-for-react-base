import { Amplify } from 'aws-amplify'
import { signIn, confirmSignIn, signOut, fetchAuthSession } from 'aws-amplify/auth'

// Re-export AWS Amplify auth functions for convenience
export { getCurrentUser } from 'aws-amplify/auth'

// Configure Amplify with Cognito settings
Amplify.configure({
  Auth: {
    Cognito: {
      userPoolId: import.meta.env.VITE_COGNITO_USER_POOL_ID,
      userPoolClientId: import.meta.env.VITE_COGNITO_CLIENT_ID,
      loginWith: {
        email: true,
      },
    },
  },
})

export interface MagicLinkPayload {
  email: string
  authChallenge: string
}

/**
 * Decode base64 encoded magic link token
 * @param encodedToken - Base64 encoded token from URL
 * @returns Decoded string
 */
export function decodeBase64(encodedToken: string): string {
  return atob(encodedToken)
}

/**
 * Decode JWT token manually (simple implementation)
 * @param token - JWT token string
 * @returns Decoded payload
 */
export function decodeJWT(token: string): MagicLinkPayload {
  const parts = token.split('.')
  if (parts.length !== 3) {
    throw new Error('Invalid JWT token')
  }
  
  const payload = parts[1]
  const decoded = atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
  return JSON.parse(decoded) as MagicLinkPayload
}

/**
 * Sign in user with Cognito using custom auth challenge
 * @param email - User's email
 * @param authChallenge - Auth challenge from magic link
 */
export async function signInWithMagicLink(email: string, authChallenge: string) {
  try {
    const result = await signIn({
      username: email,
      options: {
        authFlowType: 'CUSTOM_WITHOUT_SRP',
      },
    })

    // Handle the custom challenge response
    if (result.nextStep.signInStep === 'CONFIRM_SIGN_IN_WITH_CUSTOM_CHALLENGE') {
      // Answer the challenge with the authChallenge from the magic link
      const confirmResult = await confirmSignIn({
        challengeResponse: authChallenge,
      })
      
      return confirmResult
    }

    return result
  } catch (error) {
    console.error('Error signing in with magic link:', error)
    throw error
  }
}

/**
 * Sign out the current user
 */
export async function signOutUser() {
  try {
    await signOut()
  } catch (error) {
    console.error('Error signing out:', error)
    throw error
  }
}



/**
 * Get the current auth session with tokens
 */
export async function getAuthSession() {
  try {
    const session = await fetchAuthSession()
    return session
  } catch (error) {
    console.error('Error getting auth session:', error)
    return null
  }
}
