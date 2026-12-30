import { sql } from 'drizzle-orm'
import { check, pgTable, smallint, text, timestamp } from 'drizzle-orm/pg-core'

export const doneWindows = ['none', '7', '14', '30', 'all'] as const

// One row shared by everyone: a change made by one person applies to all.
export const boardSettingsTable = pgTable(
  'board_settings',
  {
    id: smallint().primaryKey().default(1),
    // Which finished tasks the Done column and section show: none, those of the last 7, 14 or 30 days, or all.
    doneWindow: text({ enum: doneWindows }).notNull().default('7'),
    updatedAt: timestamp({ withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [check('board_settings_single_row', sql`${table.id} = 1`)],
)
