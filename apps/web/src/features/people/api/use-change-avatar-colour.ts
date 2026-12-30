import { useMutation, useQueryClient } from '@tanstack/react-query'
import { json, send } from '@/api/requests'
import { sessionQuery } from '@/features/auth/api/session-query'
import { peopleQuery } from './people'

/** Saves the person's avatar colour, shown everywhere at once. */
export const useChangeAvatarColour = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (avatarColour: number) => send('/api/people/me', json('PATCH', { avatarColour })),
    onMutate: (avatarColour) => {
      const session = queryClient.setQueryData(sessionQuery.queryKey, (current) =>
        current ? { ...current, user: { ...current.user, avatarColour } } : current,
      )

      queryClient.setQueryData(peopleQuery.queryKey, (people) =>
        people?.map((person) =>
          person.id === session?.user.id ? { ...person, avatarColour } : person,
        ),
      )
    },
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries(sessionQuery),
        queryClient.invalidateQueries(peopleQuery),
      ]),
  })
}
