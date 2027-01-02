// What the board and the list can order tasks by, in the order the sort control offers them.
export const sortKeys = ['deadline', 'priority', 'project'] as const

export type SortKey = (typeof sortKeys)[number]
