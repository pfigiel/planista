import { Hono } from 'hono'
import { z } from 'zod'
import { signedIn, type SignedIn } from '../auth'
import { db } from '../db'
import { validate } from '../validation'
import { boardSettingsTable, doneWindows } from './db/board-settings-table'

const settingsChange = z.object({ doneWindow: z.enum(doneWindows) })

const settingsOf = (row: typeof boardSettingsTable.$inferSelect | undefined) => ({
  doneWindow: row?.doneWindow ?? '7',
})

export const settings = new Hono<SignedIn>()
  .use(signedIn)
  // Until someone changes a setting there is no row, and the defaults stand.
  .get('/', async (context) => {
    const [row] = await db.select().from(boardSettingsTable)

    return context.json(settingsOf(row))
  })
  .patch('/', validate('json', settingsChange), async (context) => {
    const change = context.req.valid('json')
    const [row] = await db
      .insert(boardSettingsTable)
      .values({ id: 1, ...change })
      .onConflictDoUpdate({ target: boardSettingsTable.id, set: change })
      .returning()

    return context.json(settingsOf(row))
  })
