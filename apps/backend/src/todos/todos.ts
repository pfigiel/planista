import { and, asc, eq, sql } from 'drizzle-orm'
import { Hono } from 'hono'
import { z } from 'zod'
import { signedIn, type SignedIn } from '../auth'
import { today } from '../calendar'
import { db } from '../db'
import { priorities } from '../tasks'
import { idOf, validate } from '../validation'
import { todoCompletionsTable, todosTable } from './db'

const fields = {
  title: z.string().trim().min(1),
  description: z.string(),
  priority: z.enum(priorities),
}

const newTodo = z.object(fields).partial().required({ title: true })
const todoChange = z.object(fields).partial()
const idParam = z.object({ id: idOf })

// Built per request, so "today" moves on at Warsaw's midnight.
const todoColumnsOf = () => ({
  id: todosTable.id,
  title: todosTable.title,
  description: todosTable.description,
  priority: todosTable.priority,
  createdAt: todosTable.createdAt,
  // Spelled out with table names, as Drizzle leaves a subquery's columns unqualified.
  doneToday: sql<boolean>`exists (
    select 1 from ${todoCompletionsTable}
    where "todo_completions"."todo_id" = "todos"."id" and "todo_completions"."day" = ${today()}
  )`,
})

const ownTodo = (id: number, ownerId: string) =>
  and(eq(todosTable.id, id), eq(todosTable.ownerId, ownerId))

const todoOf = (id: number, ownerId: string) =>
  db
    .select(todoColumnsOf())
    .from(todosTable)
    .where(ownTodo(id, ownerId))
    .then(([todo]) => todo)

// Each person sees and changes only their own to-dos; what counts as done is today's completion.
export const todos = new Hono<SignedIn>()
  .use(signedIn)
  .get('/', async (context) =>
    context.json(
      await db
        .select(todoColumnsOf())
        .from(todosTable)
        .where(eq(todosTable.ownerId, context.var.user.id))
        .orderBy(asc(todosTable.createdAt), asc(todosTable.id)),
    ),
  )
  .post('/', validate('json', newTodo), async (context) => {
    const [todo] = await db
      .insert(todosTable)
      .values({ ownerId: context.var.user.id, ...context.req.valid('json') })
      .returning({ id: todosTable.id })

    if (todo === undefined) throw new Error('Insert returned no to-do')

    return context.json(await todoOf(todo.id, context.var.user.id), 201)
  })
  .patch('/:id', validate('param', idParam), validate('json', todoChange), async (context) => {
    const { id } = context.req.valid('param')
    const changed = await db
      .update(todosTable)
      .set(context.req.valid('json'))
      .where(ownTodo(id, context.var.user.id))
      .returning({ id: todosTable.id })

    if (changed.length === 0) return context.notFound()

    return context.json(await todoOf(id, context.var.user.id))
  })
  .delete('/:id', validate('param', idParam), async (context) => {
    const { id } = context.req.valid('param')
    const deleted = await db
      .delete(todosTable)
      .where(ownTodo(id, context.var.user.id))
      .returning({ id: todosTable.id })

    return deleted.length === 0 ? context.notFound() : context.body(null, 204)
  })
  // Ticks or unticks the to-do for today; earlier days stay as they were.
  .put('/:id/done', validate('param', idParam), async (context) => {
    const { id } = context.req.valid('param')

    if ((await todoOf(id, context.var.user.id)) === undefined) return context.notFound()

    await db.insert(todoCompletionsTable).values({ todoId: id, day: today() }).onConflictDoNothing()

    return context.body(null, 204)
  })
  .delete('/:id/done', validate('param', idParam), async (context) => {
    const { id } = context.req.valid('param')

    if ((await todoOf(id, context.var.user.id)) === undefined) return context.notFound()

    await db
      .delete(todoCompletionsTable)
      .where(and(eq(todoCompletionsTable.todoId, id), eq(todoCompletionsTable.day, today())))

    return context.body(null, 204)
  })
