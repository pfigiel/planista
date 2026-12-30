import { and, eq, isNull, ne, sql, type SQL } from 'drizzle-orm'
import { Hono } from 'hono'
import { z } from 'zod'
import { signedIn, type SignedIn } from '../auth'
import { db } from '../db'
import { taskLabelsTable, tasksTable } from '../tasks/db'
import { idOf, validate } from '../validation'
import { labelColourCount, projectColourCount } from './constants'
import { labelsTable, projectsTable } from './db'
import { nextColourOf } from './utils/next-colour-of'

type GroupTable = typeof projectsTable | typeof labelsTable

type Group = {
  table: GroupTable
  paletteSize: number
  // How many main tasks use each group, finished ones included; subtasks are not counted.
  taskCounts: () => Promise<{ groupId: number | null; count: number }[]>
}

const name = z.object({ name: z.string().trim().min(1) })
const idParam = z.object({ id: idOf })

const nameTaken = (table: GroupTable, value: string, except?: number) => {
  const sameName: SQL = sql`lower(${table.name}) = lower(${value})`

  return db
    .select({ id: table.id })
    .from(table)
    .where(except === undefined ? sameName : and(sameName, ne(table.id, except)))
    .then((rows) => rows.length > 0)
}

const groupRoutesOf = ({ table, paletteSize, taskCounts }: Group) =>
  new Hono<SignedIn>()
    .use(signedIn)
    .get('/', async (context) => {
      const [groups, counts] = await Promise.all([db.select().from(table), taskCounts()])
      const countOf = new Map(counts.map(({ groupId, count }) => [groupId, count]))

      return context.json(
        groups
          .map((group) => ({ ...group, taskCount: countOf.get(group.id) ?? 0 }))
          .sort((a, b) => a.name.localeCompare(b.name, 'pl')),
      )
    })
    .post('/', validate('json', name), async (context) => {
      const { name: value } = context.req.valid('json')

      if (await nameTaken(table, value)) return context.json({ code: 'NAME_TAKEN' }, 409)

      const used = await db.select({ colour: table.colour }).from(table)
      const [group] = await db
        .insert(table)
        .values({
          name: value,
          colour: nextColourOf(
            paletteSize,
            used.map(({ colour }) => colour),
          ),
        })
        .returning()

      return context.json(group, 201)
    })
    .patch('/:id', validate('param', idParam), validate('json', name), async (context) => {
      const { id } = context.req.valid('param')
      const { name: value } = context.req.valid('json')

      if (await nameTaken(table, value, id)) return context.json({ code: 'NAME_TAKEN' }, 409)

      // The colour stays whatever the name becomes.
      const [group] = await db
        .update(table)
        .set({ name: value })
        .where(eq(table.id, id))
        .returning()

      return group === undefined ? context.notFound() : context.json(group)
    })
    // The tasks stay, without this group.
    .delete('/:id', validate('param', idParam), async (context) => {
      await db.delete(table).where(eq(table.id, context.req.valid('param').id))

      return context.body(null, 204)
    })

export const projects = groupRoutesOf({
  table: projectsTable,
  paletteSize: projectColourCount,
  taskCounts: () =>
    db
      .select({ groupId: tasksTable.projectId, count: sql<number>`count(*)::int` })
      .from(tasksTable)
      .where(isNull(tasksTable.parentId))
      .groupBy(tasksTable.projectId),
})

export const labels = groupRoutesOf({
  table: labelsTable,
  paletteSize: labelColourCount,
  taskCounts: () =>
    db
      .select({ groupId: taskLabelsTable.labelId, count: sql<number>`count(*)::int` })
      .from(taskLabelsTable)
      .innerJoin(tasksTable, eq(tasksTable.id, taskLabelsTable.taskId))
      .where(isNull(tasksTable.parentId))
      .groupBy(taskLabelsTable.labelId),
})
