import { sql } from 'drizzle-orm'
import { index, integer, pgTable, text, uniqueIndex } from 'drizzle-orm/pg-core'
import { tasksTable } from '../../tasks/db'

export const linkKinds = ['blocks', 'relates'] as const

// "blocks" reads from → to: the from task blocks the to task. "relates" has no direction.
export const taskLinksTable = pgTable(
  'task_links',
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    kind: text({ enum: linkKinds }).notNull(),
    fromTaskId: integer()
      .notNull()
      .references(() => tasksTable.id, { onDelete: 'cascade' }),
    toTaskId: integer()
      .notNull()
      .references(() => tasksTable.id, { onDelete: 'cascade' }),
  },
  (table) => [
    // One link per pair of tasks, whichever way round and of whatever kind.
    uniqueIndex('task_links_pair_unique').on(
      sql`least(${table.fromTaskId}, ${table.toTaskId})`,
      sql`greatest(${table.fromTaskId}, ${table.toTaskId})`,
    ),
    index().on(table.toTaskId),
  ],
)
