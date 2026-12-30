import { sql } from 'drizzle-orm'
import { pgTable, uniqueIndex } from 'drizzle-orm/pg-core'
import { groupColumns } from './groups-columns'

export const labelsTable = pgTable('labels', groupColumns(), (table) => [
  // Names that differ only in case count as the same.
  uniqueIndex('labels_name_unique').on(sql`lower(${table.name})`),
])
