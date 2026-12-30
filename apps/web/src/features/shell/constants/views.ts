import type { IconName } from '@planista/ui-kit'

// The two ways of looking at the tasks, in the order the navigation shows them.
export const views = [
  { to: '/', icon: 'board', label: 'shell.views.board' },
  { to: '/lista', icon: 'list', label: 'shell.views.list' },
] as const satisfies { to: string; icon: IconName; label: string }[]
