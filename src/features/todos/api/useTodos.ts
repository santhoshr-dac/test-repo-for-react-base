import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import apiClient from '@/shared/lib/apiClient'
import type { Todo, CreateTodoDto, UpdateTodoDto } from '../types'
import { toast } from 'sonner'

// Fetch all todos
export const useTodos = () => {
  return useQuery({
    queryKey: ['todos'],
    queryFn: async () => {
      const response = await apiClient.get<Todo[]>('/todos?userId=1&_limit=20')
      return response.data
    },
  })
}

// Create a new todo
export const useCreateTodo = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (data: CreateTodoDto) => {
      const response = await apiClient.post<Todo>('/todos', {
        ...data,
        userId: 1,
      })
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] })
      queryClient.invalidateQueries({ queryKey: ['todos-stats'] })
    },
  })
}

// Update a todo
export const useUpdateTodo = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: UpdateTodoDto }) => {
      const response = await apiClient.patch<Todo>(`/todos/${id}`, data)
      return { id, data: response.data }
    },
    onSuccess: ({ id, data: responseData }) => {
      // Optimistically update the cache with the data we sent
      queryClient.setQueryData<Todo[]>(['todos'], (old) => {
        if (!old) return old
        return old.map(todo => 
          todo.id === id ? { ...todo, ...responseData } : todo
        )
      })
      queryClient.invalidateQueries({ queryKey: ['todos-stats'] })
      toast.success('Todo updated successfully')
    },
    onError: () => {
      toast.error('Failed to update todo')
    },
  })
}

// Delete a todo
export const useDeleteTodo = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (id: number) => {
      await apiClient.delete(`/todos/${id}`)
      return id
    },
    onSuccess: (deletedId) => {
      // Optimistically update the cache instead of refetching
      queryClient.setQueryData<Todo[]>(['todos'], (old) => {
        if (!old) return old
        return old.filter(todo => todo.id !== deletedId)
      })
      queryClient.invalidateQueries({ queryKey: ['todos-stats'] })
      toast.success('Todo deleted successfully')
    },
    onError: () => {
      toast.error('Failed to delete todo')
    },
  })
}
