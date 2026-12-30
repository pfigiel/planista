import { queryOptions } from '@tanstack/react-query'
import { send } from '@/api/requests'

export type Comment = {
  id: number
  taskId: number
  authorId: string
  body: string
  /** An ISO timestamp. */
  createdAt: string
}

export const commentsUrlOf = (taskId: number) => `/api/tasks/${taskId}/comments`

export const commentsQueryOf = (taskId: number) =>
  queryOptions({
    queryKey: ['comments', taskId],
    // Oldest first.
    queryFn: async () => (await (await send(commentsUrlOf(taskId))).json()) as Comment[],
  })
