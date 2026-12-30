import { queryOptions } from '@tanstack/react-query'
import { send } from '@/api/requests'

/** How long a finished task stays on the board and in the list, in days, or never or always. */
export const doneWindows = ['none', '7', '14', '30', 'all'] as const

export type DoneWindow = (typeof doneWindows)[number]

export type Settings = { doneWindow: DoneWindow }

// One for everyone: a change by one person applies to all.
export const settingsQuery = queryOptions({
  queryKey: ['settings'],
  queryFn: async () => (await (await send('/api/settings')).json()) as Settings,
})
