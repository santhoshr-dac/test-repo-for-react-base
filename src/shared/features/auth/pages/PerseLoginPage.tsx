import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useSearchParams } from 'react-router-dom'
import { CheckCircle2, Loader2, XCircle } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter, Button, Input, Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui'
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp'
import { magicLinkSchema, type MagicLinkFormData } from '../schemas'
import { useMagicLinkLogin, useMagicLinkVerify, useOTPVerify } from '../api'

type AuthMode = 'email' | 'otp'

/**
 * Magic link and OTP login page - passwordless authentication
 * Users can enter email and receive either a magic link or OTP
 * Also handles magic link verification when redirected with 'link' query param
 */
export default function PerseLoginPage() {
  const [searchParams] = useSearchParams()
  const encodedLink = searchParams.get('link')
  const hasVerified = useRef(false)
  const [authMode, setAuthMode] = useState<AuthMode>('email')
  const [showOTPInput, setShowOTPInput] = useState(false)
  const [otpValue, setOtpValue] = useState('')
  
  const { sendMagicLink, sendOTP, isLoading, error, isSuccess, encryptedData, reset } = useMagicLinkLogin()
  const { 
    verifyMagicLink, 
    isLoading: isVerifying, 
    error: verifyError, 
    isSuccess: verifySuccess 
  } = useMagicLinkVerify()
  const {
    verifyOTP,
    isLoading: isVerifyingOTP,
    error: otpError,
    isSuccess: otpSuccess,
    magicLink: otpMagicLink,
  } = useOTPVerify()
  
  // Automatically verify magic link if present in URL
  useEffect(() => {
    if (encodedLink && !hasVerified.current) {
      hasVerified.current = true
      verifyMagicLink(encodedLink)
    }
  }, [encodedLink, verifyMagicLink])
  
  const form = useForm<MagicLinkFormData>({
    resolver: zodResolver(magicLinkSchema),
    defaultValues: {
      email: '',
    },
  })

  const onSubmit = async (data: MagicLinkFormData) => {
    if (authMode === 'email') {
      await sendMagicLink(data.email)
    } else {
      await sendOTP(data.email)
      setShowOTPInput(true)
    }
  }

  const handleOTPSubmit = async () => {
    if (otpValue.length === 6 && encryptedData) {
      await verifyOTP(encryptedData, otpValue)
    }
  }

  const handleTryAgain = () => {
    reset()
    form.reset()
    setShowOTPInput(false)
    setOtpValue('')
    setAuthMode('email')
  }

  // Handle successful OTP verification - open magic link
  useEffect(() => {
    if (otpSuccess && otpMagicLink) {
      window.location.href = otpMagicLink
    }
  }, [otpSuccess, otpMagicLink])

  // Show verifying state when magic link is being processed
  if (isVerifying) {
    return (
      <div className="h-full flex items-center justify-center px-4 py-16 bg-gray-50">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
              <Loader2 className="h-6 w-6 text-blue-600 animate-spin" />
            </div>
            <CardTitle>Verifying your magic link</CardTitle>
            <CardDescription>
              Please wait while we sign you in...
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    )
  }

  // Show success state after magic link verification
  if (verifySuccess) {
    return (
      <div className="h-full flex items-center justify-center px-4 py-16 bg-gray-50">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
              <CheckCircle2 className="h-6 w-6 text-green-600" />
            </div>
            <CardTitle>Successfully signed in!</CardTitle>
            <CardDescription>
              Redirecting you to the app...
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    )
  }

  // Show error state if magic link verification failed
  if (verifyError) {
    return (
      <div className="h-full flex items-center justify-center px-4 py-16 bg-gray-50">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
              <XCircle className="h-6 w-6 text-red-600" />
            </div>
            <CardTitle>Verification failed</CardTitle>
            <CardDescription>
              {verifyError}
            </CardDescription>
          </CardHeader>
          <CardFooter className="flex justify-center">
            <Button variant="outline" onClick={() => window.location.href = '/auth'}>
              Try again
            </Button>
          </CardFooter>
        </Card>
      </div>
    )
  }

  // Show OTP input screen after OTP is sent
  if (isSuccess && showOTPInput && encryptedData) {
    return (
      <div className="h-full flex items-center justify-center px-4 py-16 bg-gray-50">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle>Enter verification code</CardTitle>
            <CardDescription>
              We've sent a 6-digit code to <strong>{form.getValues('email')}</strong>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-center">
              <InputOTP
                maxLength={6}
                value={otpValue}
                onChange={setOtpValue}
                disabled={isVerifyingOTP}
              >
                <InputOTPGroup>
                  <InputOTPSlot index={0} />
                  <InputOTPSlot index={1} />
                  <InputOTPSlot index={2} />
                  <InputOTPSlot index={3} />
                  <InputOTPSlot index={4} />
                  <InputOTPSlot index={5} />
                </InputOTPGroup>
              </InputOTP>
            </div>
            {otpError && (
              <div className="rounded-md bg-red-50 p-3 text-sm text-red-800 text-center">
                {otpError}
              </div>
            )}
            <p className="text-xs text-center text-muted-foreground">
              Code valid for 5 minutes
            </p>
          </CardContent>
          <CardFooter className="flex flex-col gap-2">
            <Button 
              className="w-full" 
              onClick={handleOTPSubmit}
              disabled={otpValue.length !== 6 || isVerifyingOTP}
            >
              {isVerifyingOTP ? 'Verifying...' : 'Verify Code'}
            </Button>
            <Button variant="ghost" className="w-full" onClick={handleTryAgain}>
              Try another email
            </Button>
          </CardFooter>
        </Card>
      </div>
    )
  }

  // Show email sent confirmation for magic link
  if (isSuccess && authMode === 'email') {
    return (
      <div className="h-full flex items-center justify-center px-4 py-16 bg-gray-50">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
              <CheckCircle2 className="h-6 w-6 text-green-600" />
            </div>
            <CardTitle>Check your email</CardTitle>
            <CardDescription>
              We've sent a magic link to <strong>{form.getValues('email')}</strong>
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center text-sm text-gray-600">
            <p>Click the link in the email to sign in to your account.</p>
            <p className="mt-2">The link will expire in 15 minutes.</p>
          </CardContent>
          <CardFooter className="flex justify-center">
            <Button variant="ghost" onClick={handleTryAgain}>
              Try another email
            </Button>
          </CardFooter>
        </Card>
      </div>
    )
  }

  const logoUrl = import.meta.env.VITE_LOGO_URL

  return (
    <div className="h-full flex items-center justify-center px-4 py-16 bg-gray-50">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center pb-2">
          {logoUrl && (
            <div className="flex justify-center">
              <img src={logoUrl} alt="Logo" className="h-10 w-auto" />
            </div>
          )}
          <CardTitle className="text-2xl">Welcome back</CardTitle>
          <CardDescription className="text-base">
            Sign in with your email — no password required
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-4">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5" noValidate>
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email address</FormLabel>
                    <FormControl>
                      <Input 
                        type="email" 
                        placeholder="you@example.com"
                        className="h-11"
                        {...field}
                        disabled={isLoading}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {error && (
                <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive border border-destructive/20">
                  {error}
                </div>
              )}
              <div className="space-y-3">
                <p className="text-xs text-muted-foreground text-center">
                  Choose how you'd like to sign in
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <Button 
                    type="submit" 
                    variant={authMode === 'email' ? 'default' : 'outline'}
                    className="h-11"
                    disabled={isLoading}
                    onClick={() => setAuthMode('email')}
                  >
                    {isLoading && authMode === 'email' ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      'Email Link'
                    )}
                  </Button>
                  <Button 
                    type="submit"
                    variant={authMode === 'otp' ? 'default' : 'outline'}
                    className="h-11"
                    disabled={isLoading}
                    onClick={() => setAuthMode('otp')}
                  >
                    {isLoading && authMode === 'otp' ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      'OTP Code'
                    )}
                  </Button>
                </div>
              </div>
            </form>
          </Form>
        </CardContent>
        <CardFooter className="flex flex-col gap-3 pt-2">
          <div className="w-full border-t border-border" />
          <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <CheckCircle2 className="h-3 w-3 text-green-500" />
              Passwordless
            </span>
            <span className="flex items-center gap-1">
              <CheckCircle2 className="h-3 w-3 text-green-500" />
              Secure
            </span>
            <span className="flex items-center gap-1">
              <CheckCircle2 className="h-3 w-3 text-green-500" />
              Fast
            </span>
          </div>
        </CardFooter>
      </Card>
    </div>
  )
}
