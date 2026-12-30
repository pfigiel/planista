import type { Task } from '@/features/tasks/api/tasks'
import { dayOf } from './day-of'

/** The day a task shows: when it finished if it is done, otherwise its deadline, if any. */
export const shownDayOf = (task: Task) =>
  task.status === 'done' && task.finishedAt !== null
    ? dayOf(new Date(task.finishedAt))
    : task.deadline
