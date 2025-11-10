import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui'
import { useAuth } from '@/app/providers'
import { useTodosStats } from '../api'
import { StatsCard } from '../components'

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
          <StatsCard 
            title="Total Tasks" 
            value={stats?.total || 0}
            trend={{ value: '+12.5%', direction: 'up' }}
          >
            <div className="line-clamp-1 flex gap-2 font-medium">
              Trending up this month
            </div>
            <div className="text-muted-foreground">
              Tasks for the last 6 months
            </div>
          </StatsCard>
          
          <StatsCard 
            title="Completed" 
            value={stats?.completed || 0}
            valueClassName="text-green-600"
            trend={{ value: '+8.2%', direction: 'up' }}
          >
            <div className="line-clamp-1 flex gap-2 font-medium">
              Great progress
            </div>
            <div className="text-muted-foreground">
              Completed tasks this month
            </div>
          </StatsCard>
          
          <StatsCard 
            title="Pending" 
            value={stats?.pending || 0}
            valueClassName="text-orange-600"
            trend={{ value: '-5.1%', direction: 'down' }}
          >
            <div className="line-clamp-1 flex gap-2 font-medium">
              Trending down
            </div>
            <div className="text-muted-foreground">
              Remaining tasks to complete
            </div>
          </StatsCard>
        </div>
      )}

      <Card className="shadow-subtle">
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
