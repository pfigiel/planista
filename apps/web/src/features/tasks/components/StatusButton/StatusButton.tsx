import { useTranslation } from 'react-i18next'
import { Icon } from '@planista/ui-kit'
import type { Task } from '@/features/tasks/api/tasks'
import classes from './StatusButton.module.css'

type Props = {
  task: Task
  onClick: () => void
}

/** The task's status on a phone, opening the panel that changes it. */
export const StatusButton = ({ task, onClick }: Props) => {
  const { t } = useTranslation()
  const status = t(`tasks.status.${task.status}`)

  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-label={t('tasks.moveLabel', { status, title: task.title })}
      className={classes.root}
      onClick={onClick}
    >
      <span className={classes.box}>
        {status}
        <Icon name="chevronDown" />
      </span>
    </button>
  )
}
