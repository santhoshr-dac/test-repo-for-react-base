import { z } from 'zod'

// Demo Todo form schema
export const todoSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  completed: z.boolean().default(false),
})

export type TodoFormData = z.infer<typeof todoSchema>
