import type { DoneWindow } from '@/features/settings/api/settings'
import type { Task } from '@/features/tasks/api/tasks'
import { statuses } from '@/features/tasks/constants/task-fields'
import { recentlyFinished } from '@/features/tasks/utils/recently-finished'

type Options = {
  showSubtasks: boolean
  doneWindow: DoneWindow
  order: (a: Task, b: Task) => number
  /** YYYY-MM-DD, where the person is. */
  today: string
}

/** The tasks each column shows, in the order it shows them. */
export const boardColumnsOf = (tasks: Task[], options: Options) => {
  const shown = tasks.filter(
    (task) =>
      (options.showSubtasks || task.parentId === null) &&
      (task.status !== 'done' || recentlyFinished(task, options.doneWindow, options.today)),
  )

  return statuses.map((status) => ({
    status,
    tasks: shown.filter((task) => task.status === status).sort(options.order),
  }))
}

export type BoardColumn = ReturnType<typeof boardColumnsOf>[number]
