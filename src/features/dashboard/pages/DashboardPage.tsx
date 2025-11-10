import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui'
import { useAuth } from '@/app/providers'
import { useTodosStats } from '../api'
import { CheckCircle, ListTodo, Clock } from 'lucide-react'

// Dashboard page with stats overview
export default function DashboardPage() {
  const { user } = useAuth()
  const { data: stats, isLoading } = useTodosStats()

  return (
    <div className="container mx-auto px-6 py-8">
      <div className="mb-8">
          <h2 className="text-2xl font-semibold tracking-tight">
             Dashboard
            </h2>
            <p className="text-muted-foreground">
              Welcome back, {user?.name}!
            </p>
      </div>

      {isLoading ? (
        <div>Loading stats...</div>
      ) : (
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card className="shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Tasks</CardTitle>
              <ListTodo className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.total || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Completed</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats?.completed || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Pending</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{stats?.pending || 0}</div>
            </CardContent>
          </Card>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Quick Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-600 mb-4">
            You have {stats?.pending || 0} pending tasks to complete. Keep up the great work!
          </p>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm">Completion Rate</span>
              <span className="text-sm font-medium">
                {stats?.total ? Math.round((stats.completed / stats.total) * 100) : 0}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-primary h-2 rounded-full"
                style={{
                  width: `${stats?.total ? (stats.completed / stats.total) * 100 : 0}%`,
                }}
              ></div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
