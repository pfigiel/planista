import { boolean, pgTable, smallint, text, timestamp } from 'drizzle-orm/pg-core'

export const boardSorts = ['priority', 'deadline'] as const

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
  // How the board and the list order tasks for this person.
  boardSort: text({ enum: boardSorts }).notNull().default('priority'),
})
