import { index, integer, pgTable, primaryKey } from 'drizzle-orm/pg-core'
import { labelsTable } from '../../groups/db'
import { tasksTable } from './tasks-table'

export const taskLabelsTable = pgTable(
  'task_labels',
  {
    taskId: integer()
      .notNull()
      .references(() => tasksTable.id, { onDelete: 'cascade' }),
    labelId: integer()
      .notNull()
      .references(() => labelsTable.id, { onDelete: 'cascade' }),
  },
  (table) => [primaryKey({ columns: [table.taskId, table.labelId] }), index().on(table.labelId)],
)
