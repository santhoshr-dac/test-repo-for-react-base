import { Card, CardContent, Button } from '@/components/ui'
import { Edit, Trash2, Check } from 'lucide-react'
import type { DemoTodo } from '../types'

interface DemoTodoItemProps {
  todo: DemoTodo
  onToggleComplete: (todo: DemoTodo) => void
  onEdit: (todo: DemoTodo) => void
  onDelete: (id: number) => void
}

export function DemoTodoItem({ todo, onToggleComplete, onEdit, onDelete }: DemoTodoItemProps) {
  return (
    <Card>
      <CardContent className="flex items-center justify-between p-4">
        <div className="flex items-center gap-3 flex-1">
          <button
            onClick={() => onToggleComplete(todo)}
            className={`flex-shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center ${
              todo.completed ? 'bg-primary border-primary' : 'border-gray-300'
            }`}
          >
            {todo.completed && <Check className="w-3 h-3 text-white" />}
          </button>
          <span className={`flex-1 ${todo.completed ? 'line-through text-gray-500' : ''}`}>
            {todo.title}
          </span>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" size="icon" onClick={() => onEdit(todo)}>
            <Edit className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => onDelete(todo.id)}>
            <Trash2 className="h-4 w-4 text-red-600" />
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
