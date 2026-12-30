import { useMutation, useQueryClient } from '@tanstack/react-query'
import { json, send } from '@/api/requests'
import { tasksQuery } from '@/features/tasks/api/tasks'
import { commentsQueryOf, commentsUrlOf } from './comments'

/** Adding, changing and deleting the comments of one task; cards count them, so tasks refresh too. */
export const useCommentActions = (taskId: number) => {
  const queryClient = useQueryClient()

  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries(commentsQueryOf(taskId)),
      queryClient.invalidateQueries(tasksQuery),
    ])

  const add = useMutation({
    mutationFn: (body: string) => send(commentsUrlOf(taskId), json('POST', { body })),
    onSettled: refresh,
  })

  const change = useMutation({
    mutationFn: ({ id, body }: { id: number; body: string }) =>
      send(`${commentsUrlOf(taskId)}/${id}`, json('PATCH', { body })),
    onSettled: refresh,
  })

  const remove = useMutation({
    mutationFn: (id: number) => send(`${commentsUrlOf(taskId)}/${id}`, { method: 'DELETE' }),
    onSettled: refresh,
  })

  return { add, change, remove }
}
