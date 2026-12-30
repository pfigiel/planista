import { and, asc, eq, ne, or } from 'drizzle-orm'
import { Hono } from 'hono'
import { z } from 'zod'
import { signedIn, type SignedIn } from '../auth'
import { db } from '../db'
import { tasksTable } from '../tasks/db'
import { idOf, validate } from '../validation'
import { taskLinksTable } from './db'
import { makesLoop } from './utils/makes-loop'

// The kind as the task it is read from sees it.
const relativeKinds = ['blocks', 'blocked_by', 'relates'] as const

type RelativeKind = (typeof relativeKinds)[number]
type Link = typeof taskLinksTable.$inferSelect

const taskParam = z.object({ taskId: idOf })
const linkParam = z.object({ taskId: idOf, id: idOf })
const link = z.object({ kind: z.enum(relativeKinds), taskId: z.number().int().positive() })

const storedOf = (taskId: number, kind: RelativeKind, otherId: number) =>
  kind === 'blocked_by'
    ? { kind: 'blocks' as const, fromTaskId: otherId, toTaskId: taskId }
    : { kind, fromTaskId: taskId, toTaskId: otherId }

const relativeOf = (taskId: number, stored: Link) => ({
  id: stored.id,
  kind:
    stored.kind === 'relates'
      ? ('relates' as const)
      : stored.fromTaskId === taskId
        ? ('blocks' as const)
        : ('blocked_by' as const),
  taskId: stored.fromTaskId === taskId ? stored.toTaskId : stored.fromTaskId,
})

const linksOf = async (taskId: number) => {
  const rows = await db
    .select({
      link: taskLinksTable,
      other: { id: tasksTable.id, title: tasksTable.title, status: tasksTable.status },
    })
    .from(taskLinksTable)
    .innerJoin(
      tasksTable,
      or(
        and(eq(taskLinksTable.fromTaskId, taskId), eq(tasksTable.id, taskLinksTable.toTaskId)),
        and(eq(taskLinksTable.toTaskId, taskId), eq(tasksTable.id, taskLinksTable.fromTaskId)),
      ),
    )
    .orderBy(asc(taskLinksTable.id))

  return rows.map(({ link: stored, other }) => ({ ...relativeOf(taskId, stored), task: other }))
}

const taskOf = (id: number) =>
  db
    .select({ id: tasksTable.id, parentId: tasksTable.parentId })
    .from(tasksTable)
    .where(eq(tasksTable.id, id))
    .then(([task]) => task)

// What stops a link between these two tasks, other than the link being changed; undefined when nothing does.
const problemOf = async (taskId: number, kind: RelativeKind, otherId: number, except?: number) => {
  const [task, other] = await Promise.all([taskOf(taskId), taskOf(otherId)])

  if (task === undefined || other === undefined) return 'TASK_NOT_FOUND'
  if (taskId === otherId) return 'SAME_TASK'
  if (task.parentId === otherId || other.parentId === taskId) return 'PARENT_AND_SUBTASK'

  const others = await db
    .select()
    .from(taskLinksTable)
    .where(except === undefined ? undefined : ne(taskLinksTable.id, except))
  const stored = storedOf(taskId, kind, otherId)
  const samePair = others.some(
    (existing) =>
      (existing.fromTaskId === taskId && existing.toTaskId === otherId) ||
      (existing.fromTaskId === otherId && existing.toTaskId === taskId),
  )

  if (samePair) return 'ALREADY_LINKED'
  if (
    stored.kind === 'blocks' &&
    makesLoop(
      others.filter((existing) => existing.kind === 'blocks'),
      stored.fromTaskId,
      stored.toTaskId,
    )
  )
    return 'LOOP'

  return undefined
}

const linkOf = (taskId: number, id: number) =>
  db
    .select()
    .from(taskLinksTable)
    .where(
      and(
        eq(taskLinksTable.id, id),
        or(eq(taskLinksTable.fromTaskId, taskId), eq(taskLinksTable.toTaskId, taskId)),
      ),
    )
    .then(([found]) => found)

// Mounted under /tasks/:taskId/links. A link belongs to both its tasks, so either can change or remove it.
export const links = new Hono<SignedIn>()
  .use(signedIn)
  .get('/', validate('param', taskParam), async (context) =>
    context.json(await linksOf(context.req.valid('param').taskId)),
  )
  .post('/', validate('param', taskParam), validate('json', link), async (context) => {
    const { taskId } = context.req.valid('param')
    const { kind, taskId: otherId } = context.req.valid('json')
    const problem = await problemOf(taskId, kind, otherId)

    if (problem === 'TASK_NOT_FOUND') return context.notFound()
    if (problem !== undefined) return context.json({ code: problem }, 409)

    const [stored] = await db
      .insert(taskLinksTable)
      .values(storedOf(taskId, kind, otherId))
      .returning()

    if (stored === undefined) throw new Error('Insert returned no link')

    return context.json(relativeOf(taskId, stored), 201)
  })
  .patch(
    '/:id',
    validate('param', linkParam),
    validate('json', link.partial()),
    async (context) => {
      const { taskId, id } = context.req.valid('param')
      const current = await linkOf(taskId, id)

      if (current === undefined) return context.notFound()

      const relative = relativeOf(taskId, current)
      const kind = context.req.valid('json').kind ?? relative.kind
      const otherId = context.req.valid('json').taskId ?? relative.taskId
      const problem = await problemOf(taskId, kind, otherId, id)

      if (problem === 'TASK_NOT_FOUND') return context.notFound()
      if (problem !== undefined) return context.json({ code: problem }, 409)

      const [stored] = await db
        .update(taskLinksTable)
        .set(storedOf(taskId, kind, otherId))
        .where(eq(taskLinksTable.id, id))
        .returning()

      if (stored === undefined) throw new Error('Update returned no link')

      return context.json(relativeOf(taskId, stored))
    },
  )
  // Removes the link from both tasks.
  .delete('/:id', validate('param', linkParam), async (context) => {
    const { taskId, id } = context.req.valid('param')

    if ((await linkOf(taskId, id)) === undefined) return context.notFound()

    await db.delete(taskLinksTable).where(eq(taskLinksTable.id, id))

    return context.body(null, 204)
  })
