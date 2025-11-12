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
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui'
import { useCreateDemoTodo, useUpdateDemoTodo } from '../api'
import { demoTodoSchema, type DemoTodoFormData } from '../schemas'
import type { DemoTodo } from '../types'

interface DemoTodoFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  editingTodo: DemoTodo | null
  onSuccess: () => void
}

export function DemoTodoFormDialog({ open, onOpenChange, editingTodo, onSuccess }: DemoTodoFormDialogProps) {
  const createTodo = useCreateDemoTodo()
  const updateTodo = useUpdateDemoTodo()

  const form = useForm<DemoTodoFormData>({
    resolver: zodResolver(demoTodoSchema),
    defaultValues: {
      title: '',
      completed: false,
    },
  })

  // Reset form when editingTodo changes
  useEffect(() => {
    if (editingTodo) {
      form.reset({ title: editingTodo.title, completed: editingTodo.completed })
    } else {
      form.reset({ title: '', completed: false })
    }
  }, [editingTodo, form])

  const onSubmit = async (data: DemoTodoFormData) => {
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
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter todo title" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="completed"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center space-x-2 space-y-0">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <FormLabel className="font-medium cursor-pointer">
                    Mark as completed
                  </FormLabel>
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? 'Saving...' : editingTodo ? 'Update' : 'Create'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
