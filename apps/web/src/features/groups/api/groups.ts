import { queryOptions } from '@tanstack/react-query'
import { send } from '@/api/requests'

/** A project or a label: a named group of tasks with a colour from its palette. */
export type Group = { id: number; name: string; colour: number; taskCount: number }

const groupsQueryOf = (kind: 'projects' | 'labels') =>
  queryOptions({
    queryKey: [kind],
    // Sorted by name, the way every picker and card lists them.
    queryFn: async () => (await (await send(`/api/${kind}`)).json()) as Group[],
  })

export const projectsQuery = groupsQueryOf('projects')
export const labelsQuery = groupsQueryOf('labels')
