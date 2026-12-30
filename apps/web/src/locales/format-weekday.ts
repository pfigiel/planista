const weekdayFormat = new Intl.DateTimeFormat('pl', { weekday: 'short', timeZone: 'UTC' })

// 4 January 2026 was a Sunday, so n days after it falls on weekday n, counted from 1 for Monday.
const sundayBefore = Date.UTC(2026, 0, 4)

/** A weekday's short name, such as "pon.", counted from 1 for Monday to 7 for Sunday. */
export const formatWeekday = (weekday: number) =>
  weekdayFormat.format(new Date(sundayBefore + weekday * 24 * 60 * 60 * 1000))
