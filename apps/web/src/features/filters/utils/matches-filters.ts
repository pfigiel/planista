import { unassigned } from '@/features/filters/constants/unassigned'
import type { Filters } from '@/features/filters/contexts/filters-context'
import type { Task } from '@/features/tasks/api/tasks'

/** Whether a task passes every filter set: a subtask by its own assignee, but its parent's project and labels. */
export const matchesFilters = (task: Task, parent: Task | undefined, filters: Filters) => {
  const group = parent ?? task

  return (
    (filters.assignee === null || (task.assigneeId ?? unassigned) === filters.assignee) &&
    (filters.projectId === null || group.projectId === filters.projectId) &&
    (filters.labelId === null || group.labelIds.includes(filters.labelId))
  )
}
