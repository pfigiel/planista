import { eq } from 'drizzle-orm'
import { today } from '../../calendar'
import type { db } from '../../db'
import { taskLabelsTable, tasksTable } from '../db'
import { addDays, daysBetween, nextDeadlineOf } from './next-deadline-of'

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0]

/**
 * Makes the next copy of a repeating task just finished: its details and labels, its subtasks reset
 * to To do with their deadlines moved as far as the task's, and no comments or links.
 */
export const createNextCopy = async (transaction: Transaction, taskId: number) => {
  const [task] = await transaction.select().from(tasksTable).where(eq(tasksTable.id, taskId))

  if (task?.repeat == null || task.deadline === null || task.repeated) return

  const deadline = nextDeadlineOf(task.repeat, task.deadline, today())
  const shift = daysBetween(task.deadline, deadline)
  const [copy] = await transaction
    .insert(tasksTable)
    .values({
      title: task.title,
      description: task.description,
      priority: task.priority,
      assigneeId: task.assigneeId,
      projectId: task.projectId,
      repeat: task.repeat,
      deadline,
    })
    .returning({ id: tasksTable.id })

  if (copy === undefined) throw new Error('Insert returned no copy')

  const labels = await transaction
    .select({ labelId: taskLabelsTable.labelId })
    .from(taskLabelsTable)
    .where(eq(taskLabelsTable.taskId, taskId))

  if (labels.length > 0)
    await transaction
      .insert(taskLabelsTable)
      .values(labels.map(({ labelId }) => ({ taskId: copy.id, labelId })))

  const subtasks = await transaction
    .select()
    .from(tasksTable)
    .where(eq(tasksTable.parentId, taskId))

  if (subtasks.length > 0)
    await transaction.insert(tasksTable).values(
      subtasks.map((subtask) => ({
        parentId: copy.id,
        title: subtask.title,
        description: subtask.description,
        priority: subtask.priority,
        assigneeId: subtask.assigneeId,
        deadline: subtask.deadline === null ? null : addDays(subtask.deadline, shift),
      })),
    )

  await transaction.update(tasksTable).set({ repeated: true }).where(eq(tasksTable.id, taskId))
}
