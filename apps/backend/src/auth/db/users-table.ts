import { boolean, integer, pgTable, smallint, text, timestamp } from 'drizzle-orm/pg-core'
import { labelsTable, projectsTable } from '../../groups/db'

export const sortKeys = ['deadline', 'priority', 'project'] as const

export const usersTable = pgTable('users', {
  id: text().primaryKey(),
  name: text().notNull(),
  email: text().notNull().unique(),
  emailVerified: boolean().notNull().default(false),
  image: text(),
  createdAt: timestamp().notNull().defaultNow(),
  updatedAt: timestamp()
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
  // Which of the ten avatar colours in the designs, counted from 0.
  avatarColour: smallint().notNull().default(0),
  // How the board and the list order tasks for this person: by each key in turn, ties falling to the next.
  sortKeys: text({ enum: sortKeys }).array().notNull().default(['priority', 'deadline']),
  // What the board and the list are filtered by for this person, kept across reloads and devices.
  filterProjectId: integer().references(() => projectsTable.id, { onDelete: 'set null' }),
  filterLabelId: integer().references(() => labelsTable.id, { onDelete: 'set null' }),
  // A person's id, or `unassigned`.
  filterAssignee: text(),
  showSubtasks: boolean().notNull().default(false),
  // Whether the navigation down the side is folded away on a wide screen.
  sidebarCollapsed: boolean().notNull().default(false),
})
