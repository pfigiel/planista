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
  description: string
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

/** What a person sets on a task; the rest the API works out. */
export type TaskChange = Partial<
  Pick<
    Task,
    | 'title'
    | 'description'
    | 'status'
    | 'priority'
    | 'assigneeId'
    | 'deadline'
    | 'projectId'
    | 'labelIds'
    | 'repeat'
  >
>

export const changeTask = async (id: number, change: TaskChange) =>
  (await (await send(`${tasksUrl}/${id}`, json('PATCH', change))).json()) as Task

/** A subtask names its parent; a main task leaves `parentId` out. */
export const createTask = async (task: TaskChange & Pick<Task, 'title'> & { parentId?: number }) =>
  (await (await send(tasksUrl, json('POST', task))).json()) as Task

export const deleteTask = async (id: number) => {
  await send(`${tasksUrl}/${id}`, { method: 'DELETE' })
}
