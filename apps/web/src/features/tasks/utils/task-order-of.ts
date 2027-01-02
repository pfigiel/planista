import type { SortKey } from '@/features/filters/constants/sort-keys'
import type { Task } from '@/features/tasks/api/tasks'
import { priorityRanks } from '@/features/tasks/constants/task-fields'

type Order = (a: Task, b: Task) => number

/** Orders by a value a task may lack, putting those without one after every task with one. */
const byPresent =
  (valueOf: (task: Task) => string | undefined): Order =>
  (a, b) => {
    const [first, second] = [valueOf(a), valueOf(b)]

    if (first === undefined || second === undefined)
      return Number(first === undefined) - Number(second === undefined)

    return first.localeCompare(second, 'pl')
  }

const byLatestFinish: Order = (a, b) => (b.finishedAt ?? '').localeCompare(a.finishedAt ?? '')

/** How the board and the list order tasks: by each of the person's keys in turn, then oldest
 * first, but finished ones newest first. */
export const taskOrderOf = (keys: SortKey[], projectNames: Map<number, string>): Order => {
  const orders: Record<SortKey, Order> = {
    deadline: byPresent((task) => task.deadline ?? undefined),
    priority: (a, b) => priorityRanks[b.priority] - priorityRanks[a.priority],
    project: byPresent((task) =>
      task.projectId === null ? undefined : projectNames.get(task.projectId),
    ),
  }

  return (a, b) =>
    (a.status === 'done'
      ? byLatestFinish(a, b)
      : keys.reduce((result, key) => result || orders[key](a, b), 0)) || a.id - b.id
}
