import { useState } from 'react'
import axios from 'axios'

interface MagicLinkRequest {
  email: string
  subject: string
  URL: string
  type: 'email' | 'otp'
}

interface OTPResponse {
  status: boolean
  code: number
  message: string
  data: {
    encryptedData: string
    message: string
    expiresIn: string
  }
}

interface UseMagicLinkLoginReturn {
  sendMagicLink: (email: string) => Promise<void>
  sendOTP: (email: string) => Promise<void>
  isLoading: boolean
  error: string | null
  isSuccess: boolean
  encryptedData: string | null
  reset: () => void
}

/**
 * Custom hook for magic link authentication
 * Handles API call to send magic link email
 */
export function useMagicLinkLogin(): UseMagicLinkLoginReturn {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isSuccess, setIsSuccess] = useState(false)
  const [encryptedData, setEncryptedData] = useState<string | null>(null)

  const sendAuthRequest = async (email: string, type: 'email' | 'otp') => {
    try {
      setIsLoading(true)
      setError(null)
      
      const apiUrl = import.meta.env.VITE_MAGIC_LINK_API_URL
      const subject = import.meta.env.VITE_MAGIC_LINK_SUBJECT
      const redirectUrl = import.meta.env.VITE_MAGIC_LINK_REDIRECT_URL
      const utmSource = import.meta.env.VITE_MAGIC_LINK_UTM_SOURCE || null

      if (!apiUrl || !subject || !redirectUrl) {
        throw new Error('Magic link configuration is missing. Please check environment variables.')
      }

      const payload: MagicLinkRequest = {
        email,
        subject,
        URL: redirectUrl,
        type,
      }

      const url = utmSource ? `${apiUrl}?utmSource=${utmSource}` : apiUrl

      const response = await axios.post<OTPResponse>(url, payload, {
        headers: {
          'Accept': 'application/json, text/plain, */*',
          'Content-Type': 'application/json',
        },
      })

      // If OTP type, store encrypted data
      if (type === 'otp' && response.data.data?.encryptedData) {
        setEncryptedData(response.data.data.encryptedData)
      }

      setIsSuccess(true)
    } catch (err) {
      console.error('Magic link request failed:', err)
      const errorMessage = axios.isAxiosError(err) 
        ? `Failed to send magic link: ${err.response?.statusText || err.message}`
        : 'Failed to send magic link. Please try again.'
      setError(errorMessage)
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  const sendMagicLink = async (email: string) => {
    await sendAuthRequest(email, 'email')
  }

  const sendOTP = async (email: string) => {
    await sendAuthRequest(email, 'otp')
  }

  const reset = () => {
    setIsSuccess(false)
    setError(null)
    setIsLoading(false)
    setEncryptedData(null)
  }

  return {
    sendMagicLink,
    sendOTP,
    isLoading,
    error,
    isSuccess,
    encryptedData,
    reset,
  }
}
