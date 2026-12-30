import { queryOptions } from '@tanstack/react-query'
import { send } from '@/api/requests'
import type { Status } from '@/features/tasks/constants/task-fields'

/** As the task it is read from sees it: this task blocks the other, is blocked by it, or relates. */
export const linkKinds = ['blocked_by', 'blocks', 'relates'] as const

export type LinkKind = (typeof linkKinds)[number]

export type Link = {
  id: number
  kind: LinkKind
  taskId: number
  task: { id: number; title: string; status: Status }
}

export const linksUrlOf = (taskId: number) => `/api/tasks/${taskId}/links`

export const linksQueryOf = (taskId: number) =>
  queryOptions({
    // Under one key, so a change refreshes the other task's links as well.
    queryKey: ['links', taskId],
    queryFn: async () => (await (await send(linksUrlOf(taskId))).json()) as Link[],
  })
