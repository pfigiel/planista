import { sql } from 'drizzle-orm'
import { pgTable, uniqueIndex } from 'drizzle-orm/pg-core'
import { groupColumns } from './groups-columns'

export const projectsTable = pgTable('projects', groupColumns(), (table) => [
  // Names that differ only in case count as the same.
  uniqueIndex('projects_name_unique').on(sql`lower(${table.name})`),
])
