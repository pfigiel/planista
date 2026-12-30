import { useMutation, useQueryClient } from '@tanstack/react-query'
import { json, send } from '@/api/requests'
import { linksUrlOf, type LinkKind } from './links'

type Save = {
  taskId: number
  /** The link being changed; left out for a new one. */
  linkId?: number
  kind: LinkKind
  otherId: number
}

export const useSaveLink = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ taskId, linkId, kind, otherId }: Save) =>
      send(
        linkId === undefined ? linksUrlOf(taskId) : `${linksUrlOf(taskId)}/${linkId}`,
        json(linkId === undefined ? 'POST' : 'PATCH', { kind, taskId: otherId }),
      ),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['links'] }),
  })
}
