import { useQuery } from '@tanstack/react-query'
import demoApiClient from '@/shared/lib/demoApiClient'

interface DemoTodo {
  userId: number
  id: number
  title: string
  completed: boolean
}

interface TodosStats {
  total: number
  completed: number
  pending: number
}

// API function to fetch todos stats
export async function getTodosStats(): Promise<TodosStats> {
  const response = await demoApiClient.get<DemoTodo[]>('/todos?userId=1&_limit=20')
  const todos = response.data
  
  return {
    total: todos.length,
    completed: todos.filter(t => t.completed).length,
    pending: todos.filter(t => !t.completed).length,
  }
}

// React Query hook wrapper
export function useTodosStats() {
  return useQuery({
    queryKey: ['demo-todos-stats'],
    queryFn: getTodosStats,
  })
}
