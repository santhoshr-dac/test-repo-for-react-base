import { useAuth } from '@/app/providers'
import { Page, PageHeader, PageContent } from '@/components/ui'
import { DemoStatsCard, DemoTasksChart } from '../components'
import { useDemoTodosStats } from '../api'

// Demo Dashboard page with stats overview
export default function DemoDashboardPage() {
  const { user } = useAuth()
  const { data: stats, isLoading } = useDemoTodosStats()

  return (
    <Page>
      <PageHeader 
        title="Dashboard"
        description={`Welcome back, ${user?.name}!`}
      />

      <PageContent>
        {isLoading ? (
          <div>Loading stats...</div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
          <DemoStatsCard 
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
          </DemoStatsCard>
          
          <DemoStatsCard 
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
          </DemoStatsCard>
          
          <DemoStatsCard 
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
          </DemoStatsCard>
          </div>
        )}

        <DemoTasksChart />
      </PageContent>
    </Page>
  )
}
