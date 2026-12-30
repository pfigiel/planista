import type { Repeat } from '@/features/tasks/api/tasks'

export const repeatKinds = ['daily', 'weekly', 'monthly', 'yearly', 'interval'] as const

const partsOf = (deadline: string) => deadline.split('-').map(Number) as [number, number, number]

// Monday is 1 and Sunday 7, as the schedule stores them.
const weekdayOf = (deadline: string) => new Date(`${deadline}T00:00:00Z`).getUTCDay() || 7

/** A schedule of the chosen kind, starting from the deadline's weekday or date. */
export const repeatOf = (kind: Repeat['kind'], deadline: string): Repeat => {
  const [, month, day] = partsOf(deadline)

  switch (kind) {
    case 'daily':
      return { kind }
    case 'weekly':
      return { kind, weekdays: [weekdayOf(deadline)] }
    case 'monthly':
      return { kind, day }
    case 'yearly':
      return { kind, month, day }
    case 'interval':
      return { kind, unit: 'week', every: 2, anchor: deadline }
  }
}

/**
 * The schedule after the deadline moves: yearly follows the new date and an interval counts from
 * it, while chosen weekdays and a monthly day stay as picked.
 */
export const movedRepeatOf = (repeat: Repeat, deadline: string): Repeat => {
  if (repeat.kind === 'yearly') return repeatOf('yearly', deadline)
  if (repeat.kind === 'interval') return { ...repeat, anchor: deadline }

  return repeat
}
