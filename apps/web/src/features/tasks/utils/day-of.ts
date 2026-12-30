const pad = (value: number) => String(value).padStart(2, '0')

/** The day a moment falls on where the person is, as YYYY-MM-DD, the way deadlines are stored. */
export const dayOf = (moment: Date) =>
  `${moment.getFullYear()}-${pad(moment.getMonth() + 1)}-${pad(moment.getDate())}`
