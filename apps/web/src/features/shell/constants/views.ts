import type { IconName } from '@planista/ui-kit'

// The screens the navigation leads to, in its order; only the tasks' views are filtered.
export const views = [
  { to: '/board', icon: 'board', label: 'shell.views.board', filtered: true },
  { to: '/list', icon: 'list', label: 'shell.views.list', filtered: true },
  { to: '/todo', icon: 'checklist', label: 'shell.views.todo', filtered: false },
] as const satisfies { to: string; icon: IconName; label: string; filtered: boolean }[]
