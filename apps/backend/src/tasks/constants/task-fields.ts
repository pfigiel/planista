export const statuses = ['backlog', 'todo', 'in_progress', 'blocked', 'done'] as const
export const priorities = ['low', 'normal', 'high'] as const

export type Status = (typeof statuses)[number]
