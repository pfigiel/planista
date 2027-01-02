// The people using the app are in Poland, so "today" is Warsaw's, whatever the server's zone.
const dayFormat = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Warsaw' })

/** Today as YYYY-MM-DD where the people are. */
export const today = () => dayFormat.format(new Date())
