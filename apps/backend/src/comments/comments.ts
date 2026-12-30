import { and, asc, eq } from 'drizzle-orm'
import { Hono } from 'hono'
import { z } from 'zod'
import { signedIn, type SignedIn } from '../auth'
import { db } from '../db'
import { tasksTable } from '../tasks/db'
import { idOf, validate } from '../validation'
import { commentsTable } from './db'

const taskParam = z.object({ taskId: idOf })
const commentParam = z.object({ taskId: idOf, id: idOf })
const body = z.object({ body: z.string().trim().min(1) })

const taskExists = async (taskId: number) =>
  (await db.select({ id: tasksTable.id }).from(tasksTable).where(eq(tasksTable.id, taskId)))
    .length > 0

const commentOf = (taskId: number, id: number) =>
  db
    .select()
    .from(commentsTable)
    .where(and(eq(commentsTable.id, id), eq(commentsTable.taskId, taskId)))
    .then(([comment]) => comment)

// Mounted under /tasks/:taskId/comments. Everyone reads every comment; only its author changes one.
export const comments = new Hono<SignedIn>()
  .use(signedIn)
  .get('/', validate('param', taskParam), async (context) => {
    const { taskId } = context.req.valid('param')

    if (!(await taskExists(taskId))) return context.notFound()

    return context.json(
      await db
        .select()
        .from(commentsTable)
        .where(eq(commentsTable.taskId, taskId))
        .orderBy(asc(commentsTable.createdAt), asc(commentsTable.id)),
    )
  })
  .post('/', validate('param', taskParam), validate('json', body), async (context) => {
    const { taskId } = context.req.valid('param')

    if (!(await taskExists(taskId))) return context.notFound()

    const [comment] = await db
      .insert(commentsTable)
      .values({ taskId, authorId: context.var.user.id, ...context.req.valid('json') })
      .returning()

    return context.json(comment, 201)
  })
  .patch('/:id', validate('param', commentParam), validate('json', body), async (context) => {
    const { taskId, id } = context.req.valid('param')
    const comment = await commentOf(taskId, id)

    if (comment === undefined) return context.notFound()
    if (comment.authorId !== context.var.user.id) return context.json({ code: 'NOT_AUTHOR' }, 403)

    const [changed] = await db
      .update(commentsTable)
      .set(context.req.valid('json'))
      .where(eq(commentsTable.id, id))
      .returning()

    return context.json(changed)
  })
  .delete('/:id', validate('param', commentParam), async (context) => {
    const { taskId, id } = context.req.valid('param')
    const comment = await commentOf(taskId, id)

    if (comment === undefined) return context.notFound()
    if (comment.authorId !== context.var.user.id) return context.json({ code: 'NOT_AUTHOR' }, 403)

    await db.delete(commentsTable).where(eq(commentsTable.id, id))

    return context.body(null, 204)
  })
