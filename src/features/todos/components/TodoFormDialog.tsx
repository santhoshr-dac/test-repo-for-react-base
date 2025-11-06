import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Button,
  Input,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  Checkbox,
} from '@/components/ui'
import { useCreateTodo, useUpdateTodo } from '../api'
import { todoSchema, type TodoFormData } from '../schemas'
import type { Todo } from '../types'

interface TodoFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  editingTodo: Todo | null
  onSuccess: () => void
}

export function TodoFormDialog({ open, onOpenChange, editingTodo, onSuccess }: TodoFormDialogProps) {
  const createTodo = useCreateTodo()
  const updateTodo = useUpdateTodo()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
    watch,
  } = useForm<TodoFormData>({
    resolver: zodResolver(todoSchema),
    defaultValues: {
      title: '',
      completed: false,
    },
  })

  // Reset form when editingTodo changes
  useEffect(() => {
    if (editingTodo) {
      reset({ title: editingTodo.title, completed: editingTodo.completed })
    } else {
      reset({ title: '', completed: false })
    }
  }, [editingTodo, reset])

  const onSubmit = async (data: TodoFormData) => {
    try {
      if (editingTodo) {
        await updateTodo.mutateAsync({
          id: editingTodo.id,
          data: { title: data.title, completed: data.completed },
        })
      } else {
        await createTodo.mutateAsync(data)
      }
      onSuccess()
    } catch (error) {
      console.error('Failed to save todo:', error)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{editingTodo ? 'Edit Todo' : 'Create New Todo'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label htmlFor="title" className="block text-sm font-medium mb-1">
              Title
            </label>
            <Input id="title" {...register('title')} placeholder="Enter todo title" />
            {errors.title && <p className="text-sm text-red-600 mt-1">{errors.title.message}</p>}
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="completed"
              checked={watch('completed')}
              onCheckedChange={(value: boolean) => {
                register('completed').onChange({
                  target: { name: 'completed', value },
                })
              }}
            />
            <label htmlFor="completed" className="text-sm font-medium">
              Mark as completed
            </label>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : editingTodo ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
