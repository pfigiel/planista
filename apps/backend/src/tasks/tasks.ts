import { asc, eq, sql } from 'drizzle-orm'
import { Hono } from 'hono'
import { z } from 'zod'
import { signedIn, type SignedIn } from '../auth'
import { commentsTable } from '../comments/db'
import { db } from '../db'
import { idOf, validate } from '../validation'
import { repeatOf, type Repeat } from './constants/repeat'
import { priorities, statuses, type Status } from './constants/task-fields'
import { taskLabelsTable, tasksTable } from './db'
import { createNextCopy } from './utils/create-next-copy'

const id = z.number().int().positive()

const fields = {
  title: z.string().trim().min(1),
  description: z.string(),
  status: z.enum(statuses),
  priority: z.enum(priorities),
  assigneeId: z.string().nullable(),
  deadline: z.iso.date().nullable(),
  projectId: id.nullable(),
  labelIds: z.array(id),
  repeat: repeatOf.nullable(),
}

const newTask = z
  .object(fields)
  .partial()
  .required({ title: true })
  .extend({ parentId: id.optional() })
const taskChange = z.object(fields).partial()
const idParam = z.object({ id: idOf })

type Shape = {
  parentId: number | null
  deadline: string | null
  projectId: number | null
  labelIds: number[]
  repeat: Repeat | null
}

// The rules a task must keep whichever request changes it; the code names what broke.
const problemOf = ({ parentId, deadline, projectId, labelIds, repeat }: Shape) => {
  if (parentId !== null && (projectId !== null || labelIds.length > 0 || repeat !== null))
    return 'SUBTASK_TAKES_PARENT_FIELDS'
  if (repeat !== null && deadline === null) return 'REPEAT_NEEDS_DEADLINE'

  return undefined
}

// Entering Done stamps the time; leaving it clears the stamp.
const finishedAtOf = (from: Status | undefined, to: Status | undefined, current: Date | null) =>
  to === undefined || to === from ? current : to === 'done' ? new Date() : null

const taskColumns = {
  id: tasksTable.id,
  parentId: tasksTable.parentId,
  title: tasksTable.title,
  description: tasksTable.description,
  status: tasksTable.status,
  priority: tasksTable.priority,
  assigneeId: tasksTable.assigneeId,
  deadline: tasksTable.deadline,
  projectId: tasksTable.projectId,
  repeat: tasksTable.repeat,
  finishedAt: tasksTable.finishedAt,
  createdAt: tasksTable.createdAt,
  // Spelled out with table names: inside a subquery Drizzle leaves columns unqualified, and a bare
  // "id" would then name the subquery's own table rather than the task.
  labelIds: sql<number[]>`coalesce((
    select array_agg("task_labels"."label_id" order by "task_labels"."label_id")
    from ${taskLabelsTable} where "task_labels"."task_id" = "tasks"."id"
  ), '{}')`,
  commentCount: sql<number>`(
    select count(*)::int from ${commentsTable} where "comments"."task_id" = "tasks"."id"
  )`,
}

const taskById = async (taskId: number) => {
  const [task] = await db.select(taskColumns).from(tasksTable).where(eq(tasksTable.id, taskId))

  return task
}

const setLabels = async (
  transaction: Parameters<Parameters<typeof db.transaction>[0]>[0],
  taskId: number,
  labelIds: number[],
) => {
  await transaction.delete(taskLabelsTable).where(eq(taskLabelsTable.taskId, taskId))

  if (labelIds.length > 0)
    await transaction
      .insert(taskLabelsTable)
      .values([...new Set(labelIds)].map((labelId) => ({ taskId, labelId })))
}

export const tasks = new Hono<SignedIn>()
  .use(signedIn)
  // Every task and subtask at once: two people's tasks are few, and the board and list filter them.
  .get('/', async (context) =>
    context.json(await db.select(taskColumns).from(tasksTable).orderBy(asc(tasksTable.id))),
  )
  .get('/:id', validate('param', idParam), async (context) => {
    const task = await taskById(context.req.valid('param').id)

    return task === undefined ? context.notFound() : context.json(task)
  })
  .post('/', validate('json', newTask), async (context) => {
    const { parentId = null, labelIds = [], ...values } = context.req.valid('json')

    if (parentId !== null) {
      const [parent] = await db.select().from(tasksTable).where(eq(tasksTable.id, parentId))

      if (parent === undefined) return context.json({ code: 'PARENT_NOT_FOUND' }, 400)
      if (parent.parentId !== null) return context.json({ code: 'SUBTASKS_ONE_LEVEL_DEEP' }, 400)
    }

    const problem = problemOf({
      parentId,
      deadline: values.deadline ?? null,
      projectId: values.projectId ?? null,
      labelIds,
      repeat: values.repeat ?? null,
    })

    if (problem !== undefined) return context.json({ code: problem }, 400)

    const taskId = await db.transaction(async (transaction) => {
      const [task] = await transaction
        .insert(tasksTable)
        .values({ ...values, parentId, finishedAt: finishedAtOf(undefined, values.status, null) })
        .returning({ id: tasksTable.id })

      if (task === undefined) throw new Error('Insert returned no task')

      await setLabels(transaction, task.id, labelIds)

      return task.id
    })

    return context.json(await taskById(taskId), 201)
  })
  .patch('/:id', validate('param', idParam), validate('json', taskChange), async (context) => {
    const { id: taskId } = context.req.valid('param')
    const { labelIds, ...values } = context.req.valid('json')
    const current = await taskById(taskId)

    if (current === undefined) return context.notFound()

    const problem = problemOf({
      parentId: current.parentId,
      deadline: values.deadline === undefined ? current.deadline : values.deadline,
      projectId: values.projectId === undefined ? current.projectId : values.projectId,
      labelIds: labelIds ?? current.labelIds,
      repeat: values.repeat === undefined ? current.repeat : values.repeat,
    })

    if (problem !== undefined) return context.json({ code: problem }, 400)

    await db.transaction(async (transaction) => {
      await transaction
        .update(tasksTable)
        .set({
          ...values,
          finishedAt: finishedAtOf(current.status, values.status, current.finishedAt),
        })
        .where(eq(tasksTable.id, taskId))

      if (labelIds !== undefined) await setLabels(transaction, taskId, labelIds)

      if (values.status === 'done' && current.status !== 'done' && current.parentId === null)
        await createNextCopy(transaction, taskId)
    })

    return context.json(await taskById(taskId))
  })
  // Takes its subtasks, comments and links along.
  .delete('/:id', validate('param', idParam), async (context) => {
    await db.delete(tasksTable).where(eq(tasksTable.id, context.req.valid('param').id))

    return context.body(null, 204)
  })
