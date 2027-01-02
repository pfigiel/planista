import { index, integer, pgTable, text, timestamp } from 'drizzle-orm/pg-core'
import { usersTable } from '../../auth'
import { priorities } from '../../tasks'

// A daily to-do: its owner's alone, and kept apart from the board's tasks.
export const todosTable = pgTable(
  'todos',
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    ownerId: text()
      .notNull()
      .references(() => usersTable.id, { onDelete: 'cascade' }),
    title: text().notNull(),
    description: text().notNull().default(''),
    priority: text({ enum: priorities }).notNull().default('normal'),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [index().on(table.ownerId)],
)
