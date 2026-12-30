import type { Filters } from '@/features/filters/contexts/filters-context'
import { matchesFilters } from '@/features/filters/utils/matches-filters'
import type { BoardSort } from '@/features/people/api/use-change-board-sort'
import type { DoneWindow } from '@/features/settings/api/settings'
import type { Task } from '@/features/tasks/api/tasks'
import type { TaskLookups } from '@/features/tasks/hooks/use-task-lookups'
import { recentlyFinished } from '@/features/tasks/utils/recently-finished'
import { taskOrderOf } from '@/features/tasks/utils/task-order-of'

export type ListRow = {
  task: Task
  subtask: boolean
  /** False for a parent the filters leave out, shown only to head its matching subtasks. */
  matched: boolean
}

type Options = {
  filters: Filters
  showSubtasks: boolean
  doneWindow: DoneWindow
  sort: BoardSort
  today: string
}

/** The open or the finished tasks in order, each followed by its subtasks when they are shown. */
export const listRowsOf = (
  tasks: Task[],
  lookups: TaskLookups,
  finished: boolean,
  options: Options,
): ListRow[] => {
  const recent = (task: Task) =>
    task.status !== 'done' || recentlyFinished(task, options.doneWindow, options.today)

  return tasks
    .filter((task) => task.parentId === null && (task.status === 'done') === finished)
    .sort(taskOrderOf(options.sort))
    .flatMap((task) => {
      const subtasks = options.showSubtasks
        ? (lookups.subtasks.get(task.id) ?? []).filter((subtask) =>
            matchesFilters(subtask, task, options.filters),
          )
        : []
      const matched = matchesFilters(task, undefined, options.filters) && recent(task)

      if (!matched && !subtasks.some(recent)) return []

      return [
        { task, subtask: false, matched },
        ...subtasks.map((subtask) => ({ task: subtask, subtask: true, matched: true })),
      ]
    })
}
