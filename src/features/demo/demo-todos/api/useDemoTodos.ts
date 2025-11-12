import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import demoApiClient from '@/shared/lib/demoApiClient'
import type { DemoTodo, CreateDemoTodoDto, UpdateDemoTodoDto } from '../types'
import { toast } from 'sonner'

// Fetch all demo todos
export const useDemoTodos = () => {
  return useQuery({
    queryKey: ['demo-todos'],
    queryFn: async () => {
      const response = await demoApiClient.get<DemoTodo[]>('/todos?userId=1&_limit=20')
      return response.data
    },
  })
}

// Create a new demo todo
export const useCreateDemoTodo = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (data: CreateDemoTodoDto) => {
      const response = await demoApiClient.post<DemoTodo>('/todos', {
        ...data,
        userId: 1,
      })
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['demo-todos'] })
      queryClient.invalidateQueries({ queryKey: ['demo-todos-stats'] })
    },
  })
}

// Update a demo todo
export const useUpdateDemoTodo = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: UpdateDemoTodoDto }) => {
      const response = await demoApiClient.patch<DemoTodo>(`/todos/${id}`, data)
      return { id, data: response.data }
    },
    onSuccess: ({ id, data: responseData }) => {
      // Optimistically update the cache with the data we sent
      queryClient.setQueryData<DemoTodo[]>(['demo-todos'], (old) => {
        if (!old) return old
        return old.map(todo => 
          todo.id === id ? { ...todo, ...responseData } : todo
        )
      })
      queryClient.invalidateQueries({ queryKey: ['demo-todos-stats'] })
      toast.success('Todo updated successfully')
    },
    onError: () => {
      toast.error('Failed to update todo')
    },
  })
}

// Delete a demo todo
export const useDeleteDemoTodo = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (id: number) => {
      await demoApiClient.delete(`/todos/${id}`)
      return id
    },
    onSuccess: (deletedId) => {
      // Optimistically update the cache instead of refetching
      queryClient.setQueryData<DemoTodo[]>(['demo-todos'], (old) => {
        if (!old) return old
        return old.filter(todo => todo.id !== deletedId)
      })
      queryClient.invalidateQueries({ queryKey: ['demo-todos-stats'] })
      toast.success('Todo deleted successfully')
    },
    onError: () => {
      toast.error('Failed to delete todo')
    },
  })
}
