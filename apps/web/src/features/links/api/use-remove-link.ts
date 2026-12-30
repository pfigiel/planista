import { useMutation, useQueryClient } from '@tanstack/react-query'
import { send } from '@/api/requests'
import { linksQueryOf, linksUrlOf } from './links'

// Gone from both tasks, and from this one's list at once.
export const useRemoveLink = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ taskId, linkId }: { taskId: number; linkId: number }) =>
      send(`${linksUrlOf(taskId)}/${linkId}`, { method: 'DELETE' }),
    onMutate: ({ taskId, linkId }) =>
      queryClient.setQueryData(linksQueryOf(taskId).queryKey, (links) =>
        links?.filter((link) => link.id !== linkId),
      ),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['links'] }),
  })
}
