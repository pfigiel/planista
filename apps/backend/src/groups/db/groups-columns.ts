import { integer, smallint, text, timestamp } from 'drizzle-orm/pg-core'

// Projects and labels are both a named, coloured group of tasks.
export const groupColumns = () => ({
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  name: text().notNull(),
  // Which colour of the group's palette, counted from 0; assigned by the app, never chosen.
  colour: smallint().notNull(),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
})
