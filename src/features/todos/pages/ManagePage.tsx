import { useState } from 'react'
import { Card, CardContent, Button } from '@/components/ui'
import { useTodos, useUpdateTodo, useDeleteTodo } from '../api'
import type { Todo } from '../types'
import { Plus } from 'lucide-react'
import { TodoItem } from '../components/TodoItem'
import { TodoFormDialog } from '../components/TodoFormDialog'

// Manage page with todo CRUD operations
export default function ManagePage() {
  const { data: todos, isLoading } = useTodos()
  const updateTodo = useUpdateTodo()
  const deleteTodo = useDeleteTodo()

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null)

  const handleEdit = (todo: Todo) => {
    setEditingTodo(todo)
    setIsDialogOpen(true)
  }

  const handleToggleComplete = async (todo: Todo) => {
    await updateTodo.mutateAsync({
      id: todo.id,
      data: { completed: !todo.completed },
    })
  }

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this todo?')) {
      await deleteTodo.mutateAsync(id)
    }
  }

  const handleSuccess = () => {
    setIsDialogOpen(false)
    setEditingTodo(null)
  }

  const handleOpenDialog = () => {
    setEditingTodo(null)
    setIsDialogOpen(true)
  }

  return (
    <div className="container mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Manage Todos</h1>
          <p className="text-gray-600 mt-2">Create, edit, and manage your tasks</p>
        </div>
        <Button onClick={handleOpenDialog}>
          <Plus className="mr-2 h-4 w-4" />
          Add Todo
        </Button>
      </div>

      <TodoFormDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        editingTodo={editingTodo}
        onSuccess={handleSuccess}
      />

      {isLoading ? (
        <div>Loading todos...</div>
      ) : (
        <div className="grid gap-4">
          {todos && todos.length > 0 ? (
            todos.map((todo) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onToggleComplete={handleToggleComplete}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <p className="text-gray-600">No todos yet. Create your first todo to get started!</p>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  )
}
