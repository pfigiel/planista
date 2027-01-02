import { queryOptions } from '@tanstack/react-query'
import { send } from '@/api/requests'
import type { Priority } from '@/features/tasks/constants/task-fields'

/** A daily to-do of the signed-in person's, ticked afresh each day. */
export type Todo = {
  id: number
  title: string
  description: string
  priority: Priority
  /** Whether it was ticked today, Warsaw's day; every earlier day stays in its history. */
  doneToday: boolean
}

export type TodoFields = Pick<Todo, 'title' | 'description' | 'priority'>

export const todosQuery = queryOptions({
  queryKey: ['todos'],
  // Oldest first; the screen orders them by priority.
  queryFn: async () => (await (await send('/api/todos')).json()) as Todo[],
})
