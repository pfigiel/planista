const dayFormat = new Intl.DateTimeFormat('pl', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
})

/** A day as the cards show it, such as "pon. 28 gru": never a relative word like "jutro". */
export const formatDay = (day: string) =>
  dayFormat
    .formatToParts(new Date(`${day}T00:00:00Z`))
    .filter((part) => part.type !== 'literal')
    .map((part) => part.value)
    .join(' ')
