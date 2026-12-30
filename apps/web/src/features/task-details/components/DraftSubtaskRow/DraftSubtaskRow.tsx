import { useTranslation } from 'react-i18next'
import { IconButton } from '@planista/ui-kit'
import classes from './DraftSubtaskRow.module.css'

type Props = {
  title: string
  onRemove: () => void
}

/** A new task's subtask, only a title until the task is created. */
export const DraftSubtaskRow = ({ title, onRemove }: Props) => {
  const { t } = useTranslation()

  return (
    <div className={classes.root}>
      <span className={classes.title}>{title}</span>
      <IconButton
        label={t('taskDetails.removeSubtask', { title })}
        icon="close"
        onClick={onRemove}
      />
    </div>
  )
}
