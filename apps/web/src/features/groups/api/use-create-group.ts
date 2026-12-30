import { useMutation, useQueryClient } from '@tanstack/react-query'
import { json, send } from '@/api/requests'
import { labelsQuery, projectsQuery, type Group } from './groups'

/** Adds a project or a label, which the API gives the next colour of its palette. */
export const useCreateGroup = (kind: 'projects' | 'labels') => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (name: string) =>
      (await (await send(`/api/${kind}`, json('POST', { name }))).json()) as Group,
    onSuccess: () =>
      queryClient.invalidateQueries(kind === 'projects' ? projectsQuery : labelsQuery),
  })
}
