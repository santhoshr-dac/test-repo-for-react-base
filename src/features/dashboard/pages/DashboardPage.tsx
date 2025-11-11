import { useAuth } from '@/app/providers'
import { useTodosStats } from '../api'
import { StatsCard, TasksChart } from '../components'

// Dashboard page with stats overview
export default function DashboardPage() {
  const { user } = useAuth()
  const { data: stats, isLoading } = useTodosStats()

  return (
    <div className="container max-w-none px-6 py-8">
      <div className="mb-8">
          <h2 className="text-2xl font-semibold tracking-tight">
             Dashboard
            </h2>
            <p className="text-muted-foreground mt-1">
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

      <TasksChart />
    </div>
  )
}
