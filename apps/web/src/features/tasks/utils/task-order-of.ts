import type { BoardSort } from '@/features/people/api/use-change-board-sort'
import type { Task } from '@/features/tasks/api/tasks'
import { priorityRanks } from '@/features/tasks/constants/task-fields'

// A task with no deadline goes after every task with one.
const byDeadline = (a: Task, b: Task) => (a.deadline ?? '9999').localeCompare(b.deadline ?? '9999')
const byPriority = (a: Task, b: Task) => priorityRanks[b.priority] - priorityRanks[a.priority]
const byLatestFinish = (a: Task, b: Task) => (b.finishedAt ?? '').localeCompare(a.finishedAt ?? '')

/** How the board and the list order tasks: by the person's sort, but finished ones newest first. */
export const taskOrderOf = (sort: BoardSort) => (a: Task, b: Task) =>
  a.status === 'done'
    ? byLatestFinish(a, b) || a.id - b.id
    : (sort === 'priority'
        ? byPriority(a, b) || byDeadline(a, b)
        : byDeadline(a, b) || byPriority(a, b)) || a.id - b.id
