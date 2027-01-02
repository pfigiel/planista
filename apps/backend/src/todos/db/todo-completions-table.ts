import { date, integer, pgTable, primaryKey, timestamp } from 'drizzle-orm/pg-core'
import { todosTable } from './todos-table'

// One row for each day a to-do was done, kept after the day ends so a streak can be counted from it.
export const todoCompletionsTable = pgTable(
  'todo_completions',
  {
    todoId: integer()
      .notNull()
      .references(() => todosTable.id, { onDelete: 'cascade' }),
    // Warsaw's day, with no time.
    day: date({ mode: 'string' }).notNull(),
    completedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.todoId, table.day] })],
)
