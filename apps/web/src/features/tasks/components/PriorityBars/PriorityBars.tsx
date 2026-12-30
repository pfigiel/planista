import clsx from 'clsx'
import { useTranslation } from 'react-i18next'
import { priorityRanks, type Priority } from '@/features/tasks/constants/task-fields'
import classes from './PriorityBars.module.css'

type Props = {
  priority: Priority
  /** A finished task's high priority no longer calls for attention, so it loses its red. */
  finished: boolean
}

// Top bar first, so a high priority fills from the bottom up.
const bars = [3, 2, 1] as const

export const PriorityBars = ({ priority, finished }: Props) => {
  const { t } = useTranslation()
  const label = t(`tasks.priority.${priority}`)
  const rank = priorityRanks[priority]

  return (
    <span
      role="img"
      aria-label={label}
      title={label}
      className={clsx(classes.root, priority === 'high' && !finished && classes.urgent)}
    >
      {bars.map((bar) => (
        <span key={bar} className={clsx(classes.bar, bar <= rank && classes.lit)} />
      ))}
    </span>
  )
}
