import type { TFunction } from 'i18next'
import type { Repeat } from '@/features/tasks/api/tasks'
import { formatWeekday } from '@/locales/format-weekday'

const weekdays = ['1', '2', '3', '4', '5', '6', '7'] as const

/** How often a task repeats, as its card says it, such as "We wtorki" or "Co 2 tygodnie". */
export const repeatTextOf = (repeat: Repeat, t: TFunction) => {
  switch (repeat.kind) {
    case 'daily':
      return t('tasks.repeat.daily')
    case 'yearly':
      return t('tasks.repeat.yearly')
    case 'monthly':
      return t('tasks.repeat.monthly', { day: repeat.day })
    case 'interval':
      return t(`tasks.repeat.every.${repeat.unit}`, { count: repeat.every })
    case 'weekly': {
      const days = [...repeat.weekdays].sort((a, b) => a - b)
      const only = weekdays[(days[0] ?? 1) - 1] ?? '1'

      return days.length === 1
        ? t(`tasks.repeat.weekly.${only}`)
        : days.map((day) => formatWeekday(day)).join(', ')
    }
  }
}
