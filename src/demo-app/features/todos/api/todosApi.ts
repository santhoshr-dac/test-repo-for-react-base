import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import demoApiClient from '@/shared/lib/demoApiClient'
import type { Todo, CreateTodoDto, UpdateTodoDto } from '../types'
import { toast } from 'sonner'

// API Functions
export async function getTodos(): Promise<Todo[]> {
  const response = await demoApiClient.get<Todo[]>('/todos?userId=1&_limit=20')
  return response.data
}

export async function createTodo(data: CreateTodoDto): Promise<Todo> {
  const response = await demoApiClient.post<Todo>('/todos', {
    ...data,
    userId: 1,
  })
  return response.data
}

export async function updateTodo({ id, data }: { id: number; data: UpdateTodoDto }): Promise<Todo> {
  const response = await demoApiClient.patch<Todo>(`/todos/${id}`, data)
  return response.data
}

export async function deleteTodo(id: number): Promise<void> {
  await demoApiClient.delete(`/todos/${id}`)
}

// React Query Hooks
export const useTodos = () => {
  return useQuery({
    queryKey: ['demo-todos'],
    queryFn: getTodos,
  })
}

export const useCreateTodo = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: createTodo,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['demo-todos'] })
      queryClient.invalidateQueries({ queryKey: ['demo-todos-stats'] })
    },
  })
}

export const useUpdateTodo = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: updateTodo,
    onSuccess: (responseData, { id }) => {
      // Optimistically update the cache with the data we sent
      queryClient.setQueryData<Todo[]>(['demo-todos'], (old) => {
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

export const useDeleteTodo = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: deleteTodo,
    onSuccess: (_, deletedId) => {
      // Optimistically update the cache instead of refetching
      queryClient.setQueryData<Todo[]>(['demo-todos'], (old) => {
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
