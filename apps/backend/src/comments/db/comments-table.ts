import { index, integer, pgTable, text, timestamp } from 'drizzle-orm/pg-core'
import { usersTable } from '../../auth'
import { tasksTable } from '../../tasks/db'

export const commentsTable = pgTable(
  'comments',
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    taskId: integer()
      .notNull()
      .references(() => tasksTable.id, { onDelete: 'cascade' }),
    authorId: text()
      .notNull()
      .references(() => usersTable.id, { onDelete: 'cascade' }),
    body: text().notNull(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [index().on(table.taskId)],
)
