import { Card, CardHeader, CardTitle, CardDescription, CardFooter, CardAction, Badge } from '@/components/ui'
import { ReactNode } from 'react'
import { TrendingUp, TrendingDown } from 'lucide-react'

interface DemoStatsCardProps {
  title: string
  value: number | string
  valueClassName?: string
  trend?: {
    value: string
    direction: 'up' | 'down'
  }
  children?: ReactNode
}

export default function DemoStatsCard({ 
  title, 
  value, 
  valueClassName,
  trend,
  children 
}: DemoStatsCardProps) {
  return (
    <Card className="relative shadow-subtle">
      <CardHeader>
        <CardDescription>{title}</CardDescription>
        <CardTitle className={`text-2xl font-semibold tabular-nums @[250px]/card:text-3xl ${valueClassName || ''}`}>
          {value}
        </CardTitle>
        {trend && (
          <CardAction>
            <Badge variant="outline" className="gap-1">
              {trend.direction === 'up' ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
              {trend.value}
            </Badge>
          </CardAction>
        )}
      </CardHeader>
      {children && (
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          {children}
        </CardFooter>
      )}
    </Card>
  )
}
