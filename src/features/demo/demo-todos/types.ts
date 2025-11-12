export interface DemoTodo {
  userId: number
  id: number
  title: string
  completed: boolean
}

export interface CreateDemoTodoDto {
  title: string
  completed: boolean
}

export interface UpdateDemoTodoDto {
  title?: string
  completed?: boolean
}
