import type { DoneWindow } from '@/features/settings/api/settings'
import type { Task } from '@/features/tasks/api/tasks'
import { dayOf } from './day-of'
import { daysBetween } from './days-between'

/** Whether a finished task is still within the Done window, counted in days up to today. */
export const recentlyFinished = (task: Task, doneWindow: DoneWindow, today: string) => {
  if (doneWindow === 'all') return true
  if (doneWindow === 'none' || task.finishedAt === null) return false

  return daysBetween(dayOf(new Date(task.finishedAt)), today) <= Number(doneWindow)
}
