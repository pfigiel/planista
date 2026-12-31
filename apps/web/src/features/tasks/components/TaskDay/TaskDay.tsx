import clsx from 'clsx'
import { useTranslation } from 'react-i18next'
import { Icon } from '@planista/ui-kit'
import type { Task } from '@/features/tasks/api/tasks'
import { daysBetween } from '@/features/tasks/utils/days-between'
import { shownDayOf } from '@/features/tasks/utils/shown-day-of'
import { formatDay } from '@/locales/format-day'
import classes from './TaskDay.module.css'

type Props = {
  task: Task
  /** YYYY-MM-DD, where the person is. */
  today: string
}

/** The deadline, amber within a week and red once it has passed, or the day a finished task finished, with a check. */
export const TaskDay = ({ task, today }: Props) => {
  const { t } = useTranslation()
  const day = shownDayOf(task)

  if (day === null) return null

  const finished = task.status === 'done'
  const late = !finished && day < today
  const soon = !finished && !late && daysBetween(today, day) <= 7

  return (
    <span className={clsx(classes.root, late && classes.late, soon && classes.soon)}>
      {finished ? (
        <span
          role="img"
          aria-label={t('tasks.finished')}
          title={t('tasks.finished')}
          className={classes.icon}
        >
          <Icon name="check" />
        </span>
      ) : (
        <Icon name="calendar" />
      )}
      {formatDay(day)}
    </span>
  )
}
