import { useMutation, useQueryClient } from '@tanstack/react-query'
import { json, send } from '@/api/requests'
import { tasksQuery } from '@/features/tasks/api/tasks'
import { labelsQuery, projectsQuery, type Group } from './groups'

export type GroupKind = 'projects' | 'labels'

/** Renames or deletes a project or a label; tasks show either at once. */
export const useGroupActions = (kind: GroupKind) => {
  const queryClient = useQueryClient()
  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries(kind === 'projects' ? projectsQuery : labelsQuery),
      queryClient.invalidateQueries(tasksQuery),
    ])

  const rename = useMutation({
    // Throws a `RequestError` with `NAME_TAKEN` when another group has the name.
    mutationFn: ({ id, name }: Pick<Group, 'id' | 'name'>) =>
      send(`/api/${kind}/${id}`, json('PATCH', { name })),
    onSuccess: refresh,
  })
  const remove = useMutation({
    mutationFn: (id: number) => send(`/api/${kind}/${id}`, { method: 'DELETE' }),
    onSettled: refresh,
  })

  return { rename, remove }
}
