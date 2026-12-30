import { z } from 'zod'

const date = z.iso.date()

// Weekdays count from 1, Monday, to 7, Sunday. Monthly and yearly keep the day asked for, so
// "monthly on the 31st" can fall on 30 April and return to 31 May.
export const repeatOf = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('daily') }),
  z.object({
    kind: z.literal('weekly'),
    weekdays: z.array(z.number().int().min(1).max(7)).min(1),
  }),
  z.object({ kind: z.literal('monthly'), day: z.number().int().min(1).max(31) }),
  z.object({
    kind: z.literal('yearly'),
    month: z.number().int().min(1).max(12),
    day: z.number().int().min(1).max(31),
  }),
  // Every X days, weeks or months, counted from the anchor so a short month never shifts the series.
  z.object({
    kind: z.literal('interval'),
    unit: z.enum(['day', 'week', 'month']),
    every: z.number().int().min(1),
    anchor: date,
  }),
])

export type Repeat = z.infer<typeof repeatOf>
