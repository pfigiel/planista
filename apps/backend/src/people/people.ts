import { asc, eq } from 'drizzle-orm'
import { Hono } from 'hono'
import { z } from 'zod'
import { signedIn, sortKeys, usersTable, type SignedIn } from '../auth'
import { db } from '../db'
import { validate } from '../validation'
import { avatarColourCount } from './constants'

const person = {
  id: usersTable.id,
  name: usersTable.name,
  avatarColour: usersTable.avatarColour,
}

const ownChange = z
  .object({
    avatarColour: z
      .number()
      .int()
      .min(0)
      .max(avatarColourCount - 1),
    sortKeys: z
      .array(z.enum(sortKeys))
      .refine((keys) => new Set(keys).size === keys.length, 'Each key at most once'),
    filterProjectId: z.number().int().positive().nullable(),
    filterLabelId: z.number().int().positive().nullable(),
    filterAssignee: z.string().min(1).nullable(),
    showSubtasks: z.boolean(),
    sidebarCollapsed: z.boolean(),
  })
  .partial()

export const people = new Hono<SignedIn>()
  .use(signedIn)
  .get('/', async (context) =>
    context.json(await db.select(person).from(usersTable).orderBy(asc(usersTable.name))),
  )
  .patch('/me', validate('json', ownChange), async (context) => {
    const [me] = await db
      .update(usersTable)
      .set(context.req.valid('json'))
      .where(eq(usersTable.id, context.var.user.id))
      .returning({
        ...person,
        sortKeys: usersTable.sortKeys,
        filterProjectId: usersTable.filterProjectId,
        filterLabelId: usersTable.filterLabelId,
        filterAssignee: usersTable.filterAssignee,
        showSubtasks: usersTable.showSubtasks,
        sidebarCollapsed: usersTable.sidebarCollapsed,
      })

    return context.json(me)
  })
