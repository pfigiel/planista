import type { BoardSort } from '@/features/people/api/use-change-board-sort'
import type { DoneWindow } from '@/features/settings/api/settings'
import type { Task } from '@/features/tasks/api/tasks'
import { priorityRanks, statuses, type Status } from '@/features/tasks/constants/task-fields'
import { dayOf } from '@/features/tasks/utils/day-of'
import { daysBetween } from '@/features/tasks/utils/days-between'

type Options = {
  showSubtasks: boolean
  doneWindow: DoneWindow
  sort: BoardSort
  /** YYYY-MM-DD, where the person is. */
  today: string
}

const recentlyFinished = (task: Task, doneWindow: DoneWindow, today: string) => {
  if (doneWindow === 'all') return true
  if (doneWindow === 'none' || task.finishedAt === null) return false

  return daysBetween(dayOf(new Date(task.finishedAt)), today) <= Number(doneWindow)
}

// A task with no deadline goes after every task with one.
const byDeadline = (a: Task, b: Task) => (a.deadline ?? '9999').localeCompare(b.deadline ?? '9999')
const byPriority = (a: Task, b: Task) => priorityRanks[b.priority] - priorityRanks[a.priority]
const byLatestFinish = (a: Task, b: Task) => (b.finishedAt ?? '').localeCompare(a.finishedAt ?? '')

/** The tasks each column shows, in the order it shows them; Done always newest first. */
export const boardColumnsOf = (tasks: Task[], options: Options) => {
  const order = (a: Task, b: Task) =>
    a.status === 'done'
      ? byLatestFinish(a, b) || a.id - b.id
      : (options.sort === 'priority'
          ? byPriority(a, b) || byDeadline(a, b)
          : byDeadline(a, b) || byPriority(a, b)) || a.id - b.id

  const shown = tasks.filter(
    (task) =>
      (options.showSubtasks || task.parentId === null) &&
      (task.status !== 'done' || recentlyFinished(task, options.doneWindow, options.today)),
  )

  return statuses.map((status) => ({
    status,
    tasks: shown.filter((task) => task.status === status).sort(order),
  })) satisfies { status: Status; tasks: Task[] }[]
}

export type BoardColumn = ReturnType<typeof boardColumnsOf>[number]
