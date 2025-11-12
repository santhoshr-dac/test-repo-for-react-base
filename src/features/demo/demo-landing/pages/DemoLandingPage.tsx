import { Link } from 'react-router-dom'
import { Button } from '@/components/ui'
import { CheckCircle, ListTodo, Users } from 'lucide-react'

// Demo Landing page with hero section and features
export default function DemoLandingPage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-white py-20 px-6">
        <div className="container mx-auto text-center">
          <h1 className="text-5xl font-bold mb-6 text-primary">Welcome to Todo App</h1>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            Manage your tasks efficiently with our intuitive todo application. Stay organized and productive.
          </p>
          <div className="flex gap-4 justify-center">
            <Link to="/register">
              <Button size="lg" variant="secondary">
                Get Started
              </Button>
            </Link>
            <Link to="/login">
              <Button size="lg" variant="outline" className="bg-white text-primary hover:bg-gray-100">
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-6">
        <div className="container mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Features</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center p-6">
              <div className="inline-block p-4 bg-primary/10 rounded-full mb-4">
                <ListTodo className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Task Management</h3>
              <p className="text-gray-600">Create, edit, and organize your todos with ease</p>
            </div>
            <div className="text-center p-6">
              <div className="inline-block p-4 bg-primary/10 rounded-full mb-4">
                <CheckCircle className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Track Progress</h3>
              <p className="text-gray-600">Monitor your completed tasks and productivity</p>
            </div>
            <div className="text-center p-6">
              <div className="inline-block p-4 bg-primary/10 rounded-full mb-4">
                <Users className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">User Friendly</h3>
              <p className="text-gray-600">Simple and intuitive interface for everyone</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
