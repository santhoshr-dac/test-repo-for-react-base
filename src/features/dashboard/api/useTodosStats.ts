import { useQuery } from '@tanstack/react-query'
import apiClient from '@/shared/lib/apiClient'

interface Todo {
  userId: number
  id: number
  title: string
  completed: boolean
}

// Fetch todos for dashboard stats
export const useTodosStats = () => {
  return useQuery({
    queryKey: ['todos-stats'],
    queryFn: async () => {
      const response = await apiClient.get<Todo[]>('/todos?userId=1&_limit=20')
      const todos = response.data
      return {
        total: todos.length,
        completed: todos.filter(t => t.completed).length,
        pending: todos.filter(t => !t.completed).length,
      }
    },
  })
}
