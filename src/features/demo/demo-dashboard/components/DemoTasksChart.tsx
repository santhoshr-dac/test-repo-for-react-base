import { Card, CardHeader, CardTitle, CardContent, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui'
import { Line, LineChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import type { ChartConfig } from '@/components/ui/chart'

// Dummy data for the demo chart
const demoChartData = [
  { month: 'Jan', total: 65, completed: 45, pending: 20 },
  { month: 'Feb', total: 72, completed: 52, pending: 20 },
  { month: 'Mar', total: 78, completed: 48, pending: 30 },
  { month: 'Apr', total: 85, completed: 62, pending: 23 },
  { month: 'May', total: 90, completed: 58, pending: 32 },
  { month: 'Jun', total: 95, completed: 70, pending: 25 },
]

const demoChartConfig = {
  total: {
    label: 'Total',
    color: 'var(--chart-1)',
  },
  completed: {
    label: 'Completed',
    color: 'var(--chart-2)',
  },
  pending: {
    label: 'Pending',
    color: 'var(--chart-3)',
  },
} satisfies ChartConfig

export default function DemoTasksChart() {
  return (
    <Card className="shadow-subtle">
      <CardHeader>
        <CardTitle>Tasks Overview</CardTitle>
      </CardHeader>
      <CardContent>
        <ChartContainer config={demoChartConfig} className="h-[300px] w-full">
          <LineChart data={demoChartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="month" 
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <YAxis 
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Line 
              type="monotone" 
              dataKey="total" 
              stroke="var(--color-total)" 
              strokeWidth={2}
              dot={{ fill: 'var(--color-total)' }}
            />
            <Line 
              type="monotone" 
              dataKey="completed" 
              stroke="var(--color-completed)" 
              strokeWidth={2}
              dot={{ fill: 'var(--color-completed)' }}
            />
            <Line 
              type="monotone" 
              dataKey="pending" 
              stroke="var(--color-pending)" 
              strokeWidth={2}
              dot={{ fill: 'var(--color-pending)' }}
            />
          </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
