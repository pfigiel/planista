import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  type AnyPgColumn,
} from 'drizzle-orm/pg-core'
import { usersTable } from '../../auth'
import { projectsTable } from '../../groups/db'
import type { Repeat } from '../constants/repeat'
import { priorities, statuses } from '../constants/task-fields'

// A task or, with a parent, a subtask. Subtasks go one level deep and take their project, labels
// and repeat from the parent, so they leave those empty.
export const tasksTable = pgTable(
  'tasks',
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    parentId: integer().references((): AnyPgColumn => tasksTable.id, { onDelete: 'cascade' }),
    title: text().notNull(),
    description: text().notNull().default(''),
    status: text({ enum: statuses }).notNull().default('todo'),
    priority: text({ enum: priorities }).notNull().default('normal'),
    assigneeId: text().references(() => usersTable.id, { onDelete: 'set null' }),
    // A day with no time.
    deadline: date({ mode: 'string' }),
    projectId: integer().references(() => projectsTable.id, { onDelete: 'set null' }),
    repeat: jsonb().$type<Repeat>(),
    // Set once finishing a repeating task has made its next copy, so finishing it again makes none.
    repeated: boolean().notNull().default(false),
    // When the task last moved to Done, for the Done column's window and the date its card shows.
    finishedAt: timestamp({ withTimezone: true }),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [index().on(table.parentId)],
)
