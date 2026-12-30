// The board's columns, left to right, as the API names each status.
export const statuses = ['backlog', 'todo', 'in_progress', 'blocked', 'done'] as const

export type Status = (typeof statuses)[number]

// Lit bars on a card, and the order "by priority" sorts in, highest first.
export const priorityRanks = { low: 1, normal: 2, high: 3 } as const

export type Priority = keyof typeof priorityRanks
