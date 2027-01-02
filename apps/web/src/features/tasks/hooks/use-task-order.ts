import { useSuspenseQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { useSortKeys } from '@/features/filters/hooks/use-sort-keys'
import { projectsQuery } from '@/features/groups/api/groups'
import { taskOrderOf } from '@/features/tasks/utils/task-order-of'

/** The order the board and the list show tasks in, for the person signed in. */
export const useTaskOrder = () => {
  const keys = useSortKeys()
  const { data: projects } = useSuspenseQuery(projectsQuery)

  return useMemo(
    () => taskOrderOf(keys, new Map(projects.map(({ id, name }) => [id, name]))),
    [keys, projects],
  )
}
