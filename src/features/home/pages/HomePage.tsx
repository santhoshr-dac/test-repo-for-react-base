import { Navigate, useNavigate } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/app/providers'

// Landing page component
function LandingPage() {
  const navigate = useNavigate()

  return (
    <div className="container mx-auto px-4 py-16">
      <div className="flex min-h-[60vh] items-center justify-center">
        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle className="text-3xl">Welcome to React Base App</CardTitle>
            <CardDescription className="text-base">
              A clean template for building React applications
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">
              This is a minimal base template with authentication and reusable UI components.
            </p>
            
            <div className="rounded-lg border bg-muted/50 p-4">
              <h3 className="font-semibold mb-2">Demo Mode Available</h3>
              <p className="text-sm text-muted-foreground mb-2">
                To explore sample features (dashboard, todos, maps, wizard), enable demo mode:
              </p>
              <code className="block bg-background px-3 py-2 rounded text-sm">
                VITE_DEMO_MODE=true
              </code>
              <p className="text-xs text-muted-foreground mt-2">
                Set this in your <code className="bg-background px-1 rounded">.env</code> file
              </p>
            </div>

            <div className="pt-4">
              <p className="text-sm text-muted-foreground">
                Get started by customizing this page or building your own features in the{' '}
                <code className="bg-muted px-1 rounded">src/features/</code> directory.
              </p>
            </div>

            <div className="pt-6 flex justify-center">
              <Button 
                onClick={() => navigate('/auth')}
                size="lg"
              >
                Login
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// Home route component that redirects based on auth
export default function HomePage() {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : <LandingPage />
}
