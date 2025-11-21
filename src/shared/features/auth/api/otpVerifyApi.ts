import { useState, useCallback } from 'react'
import axios from 'axios'

interface VerifyOTPRequest {
  encryptedData: string
  otp: string
}

interface VerifyOTPResponse {
  status: boolean
  code: number
  message: string
  data: {
    magicLink: string
    email: string
    message: string
  }
}

interface UseOTPVerifyResult {
  verifyOTP: (encryptedData: string, otp: string) => Promise<void>
  isLoading: boolean
  error: string | null
  isSuccess: boolean
  magicLink: string | null
}

/**
 * Custom hook to handle OTP verification
 */
export function useOTPVerify(): UseOTPVerifyResult {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isSuccess, setIsSuccess] = useState(false)
  const [magicLink, setMagicLink] = useState<string | null>(null)

  const verifyOTP = useCallback(async (encryptedData: string, otp: string) => {
    setIsLoading(true)
    setError(null)
    setIsSuccess(false)
    setMagicLink(null)

    try {
      const apiUrl = import.meta.env.VITE_VERIFY_OTP_API_URL

      if (!apiUrl) {
        throw new Error('OTP verification API URL is missing. Please check environment variables.')
      }

      const payload: VerifyOTPRequest = {
        encryptedData,
        otp,
      }

      const response = await axios.post<VerifyOTPResponse>(apiUrl, payload, {
        headers: {
          'Accept': 'application/json, text/plain, */*',
          'Content-Type': 'application/json',
        },
      })

      if (response.data.status && response.data.data.magicLink) {
        setMagicLink(response.data.data.magicLink)
        setIsSuccess(true)
      } else {
        throw new Error('Invalid OTP response')
      }
    } catch (err) {
      console.error('OTP verification failed:', err)
      const errorMessage = axios.isAxiosError(err)
        ? `Failed to verify OTP: ${err.response?.data?.message || err.response?.statusText || err.message}`
        : 'Failed to verify OTP. Please try again.'
      setError(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }, [])

  return {
    verifyOTP,
    isLoading,
    error,
    isSuccess,
    magicLink,
  }
}
