import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useSearchParams } from 'react-router-dom'
import { CheckCircle2, Loader2, XCircle } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter, Button, Input, Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui'
import { magicLinkSchema, type MagicLinkFormData } from '../schemas'
import { useMagicLinkLogin, useMagicLinkVerify } from '../api'

/**
 * Magic link login page - passwordless authentication
 * Users enter email and receive a secure login link
 * Also handles magic link verification when redirected with 'link' query param
 */
export default function PerseLoginPage() {
  const [searchParams] = useSearchParams()
  const encodedLink = searchParams.get('link')
  const hasVerified = useRef(false)
  
  const { sendMagicLink, isLoading, error, isSuccess, reset } = useMagicLinkLogin()
  const { 
    verifyMagicLink, 
    isLoading: isVerifying, 
    error: verifyError, 
    isSuccess: verifySuccess 
  } = useMagicLinkVerify()
  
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
    await sendMagicLink(data.email)
  }

  const handleTryAgain = () => {
    reset()
    form.reset()
  }

  // Show verifying state when magic link is being processed
  if (isVerifying) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-gray-50">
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
      <div className="min-h-screen flex items-center justify-center px-4 bg-gray-50">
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
      <div className="min-h-screen flex items-center justify-center px-4 bg-gray-50">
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

  if (isSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-gray-50">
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

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-gray-50">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Sign in with Magic Link</CardTitle>
          <CardDescription>Enter your email and we'll send you a secure login link</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input 
                        type="email" 
                        placeholder="you@example.com" 
                        {...field}
                        disabled={isLoading}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {error && (
                <div className="rounded-md bg-red-50 p-3 text-sm text-red-800">
                  {error}
                </div>
              )}
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? 'Sending...' : 'Send Magic Link'}
              </Button>
            </form>
          </Form>
        </CardContent>
        <CardFooter className="flex justify-center">
          <p className="text-sm text-gray-600">
            No password needed • Secure & convenient
          </p>
        </CardFooter>
      </Card>
    </div>
  )
}
