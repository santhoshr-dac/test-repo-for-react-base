export interface Todo {
  userId: number
  id: number
  title: string
  completed: boolean
}

export interface CreateTodoDto {
  title: string
  completed: boolean
}

export interface UpdateTodoDto {
  title?: string
  completed?: boolean
}
