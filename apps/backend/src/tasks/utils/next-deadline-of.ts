import type { Repeat } from '../constants/repeat'

const dayMs = 24 * 60 * 60 * 1000

const dateOf = (day: string) => new Date(`${day}T00:00:00Z`)
const dayOf = (date: Date) => date.toISOString().slice(0, 10)
export const addDays = (day: string, days: number) =>
  dayOf(new Date(dateOf(day).getTime() + days * dayMs))

export const daysBetween = (from: string, to: string) =>
  Math.round((dateOf(to).getTime() - dateOf(from).getTime()) / dayMs)

const lastDayOf = (year: number, month: number) => new Date(Date.UTC(year, month, 0)).getUTCDate()

// A month too short for the day falls back to its last day: the 31st lands on 30 April.
const clampedDay = (year: number, month: number, day: number) =>
  dayOf(new Date(Date.UTC(year, month - 1, Math.min(day, lastDayOf(year, month)))))

// Monday is 1 and Sunday 7, as the schedule stores them.
const weekdayOf = (day: string) => dateOf(day).getUTCDay() || 7

/** The first day the schedule falls on after `after`. */
const nextOnSchedule = (repeat: Repeat, after: string): string => {
  const [year, month] = after.split('-').map(Number) as [number, number]

  switch (repeat.kind) {
    case 'daily':
      return addDays(after, 1)
    case 'weekly': {
      for (let step = 1; step <= 7; step += 1) {
        const day = addDays(after, step)

        if (repeat.weekdays.includes(weekdayOf(day))) return day
      }

      throw new Error('A weekly repeat needs at least one weekday')
    }
    case 'monthly': {
      const thisMonth = clampedDay(year, month, repeat.day)

      return thisMonth > after
        ? thisMonth
        : clampedDay(month === 12 ? year + 1 : year, (month % 12) + 1, repeat.day)
    }
    case 'yearly': {
      const thisYear = clampedDay(year, repeat.month, repeat.day)

      return thisYear > after ? thisYear : clampedDay(year + 1, repeat.month, repeat.day)
    }
    case 'interval': {
      if (repeat.unit !== 'month') {
        const length = repeat.every * (repeat.unit === 'week' ? 7 : 1)
        const steps = Math.max(0, Math.floor(daysBetween(repeat.anchor, after) / length) + 1)

        return addDays(repeat.anchor, steps * length)
      }

      // Months from the anchor, each on the anchor's day or its month's last.
      const [anchorYear, anchorMonth, anchorDay] = repeat.anchor.split('-').map(Number) as [
        number,
        number,
        number,
      ]

      for (let step = 0; ; step += repeat.every) {
        const months = anchorMonth - 1 + step
        const day = clampedDay(anchorYear + Math.floor(months / 12), (months % 12) + 1, anchorDay)

        if (day > after) return day
      }
    }
  }
}

/**
 * The next copy's deadline: the first date on the schedule after the one just finished, so an early
 * finish doesn't bring the task straight back, and never before today, so missed dates are skipped.
 */
export const nextDeadlineOf = (repeat: Repeat, deadline: string, today: string) => {
  const next = nextOnSchedule(repeat, deadline)

  return next >= today ? next : nextOnSchedule(repeat, addDays(today, -1))
}
