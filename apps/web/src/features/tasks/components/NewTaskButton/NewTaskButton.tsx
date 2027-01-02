import { useTranslation } from 'react-i18next'
import { Icon } from '@planista/ui-kit'
import { TaskLink } from '@/features/tasks/components/TaskLink'
import { newTask } from '@/features/tasks/constants/new-task'
import classes from './NewTaskButton.module.css'

/** Opens a new task from a task view on a wide screen; the phone's bar has its own. */
export const NewTaskButton = () => {
  const { t } = useTranslation()

  return (
    <TaskLink taskId={newTask} className={classes.root}>
      <Icon name="plus" />
      {t('tasks.newTask')}
    </TaskLink>
  )
}
