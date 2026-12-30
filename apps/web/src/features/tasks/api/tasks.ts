import { queryOptions } from '@tanstack/react-query'
import { json, send } from '@/api/requests'
import type { Priority, Status } from '@/features/tasks/constants/task-fields'

export type Repeat =
  | { kind: 'daily' }
  | { kind: 'weekly'; weekdays: number[] }
  | { kind: 'monthly'; day: number }
  | { kind: 'yearly'; month: number; day: number }
  | { kind: 'interval'; unit: 'day' | 'week' | 'month'; every: number; anchor: string }

export type Task = {
  id: number
  parentId: number | null
  title: string
  status: Status
  priority: Priority
  assigneeId: string | null
  /** A day, as YYYY-MM-DD. */
  deadline: string | null
  projectId: number | null
  labelIds: number[]
  repeat: Repeat | null
  finishedAt: string | null
  commentCount: number
}

const tasksUrl = '/api/tasks'

// Every task and subtask: the views filter and sort them in the browser.
export const tasksQuery = queryOptions({
  queryKey: ['tasks'],
  queryFn: async () => (await (await send(tasksUrl)).json()) as Task[],
})

export const changeTask = async (id: number, change: Partial<Pick<Task, 'status'>>) =>
  (await (await send(`${tasksUrl}/${id}`, json('PATCH', change))).json()) as Task
