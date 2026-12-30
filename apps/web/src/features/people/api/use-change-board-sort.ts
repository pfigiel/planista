import { useMutation, useQueryClient } from '@tanstack/react-query'
import { json, send } from '@/api/requests'
import { sessionQuery } from '@/features/auth/api/session-query'

export type BoardSort = 'priority' | 'deadline'

// Saved for the person, who finds it as they left it on any device; the session carries it.
export const useChangeBoardSort = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (boardSort: BoardSort) => send('/api/people/me', json('PATCH', { boardSort })),
    onMutate: (boardSort) =>
      queryClient.setQueryData(sessionQuery.queryKey, (session) =>
        session ? { ...session, user: { ...session.user, boardSort } } : session,
      ),
    onSettled: () => queryClient.invalidateQueries(sessionQuery),
  })
}
