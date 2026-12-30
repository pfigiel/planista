import { asc, eq } from 'drizzle-orm'
import { Hono } from 'hono'
import { z } from 'zod'
import { boardSorts, signedIn, usersTable, type SignedIn } from '../auth'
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
    boardSort: z.enum(boardSorts),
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
      .returning({ ...person, boardSort: usersTable.boardSort })

    return context.json(me)
  })
