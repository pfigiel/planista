const timeFormat = new Intl.DateTimeFormat('pl', { hour: '2-digit', minute: '2-digit' })

/** The time of day where the person is, such as "09:05". */
export const formatTime = (moment: Date) => timeFormat.format(moment)
