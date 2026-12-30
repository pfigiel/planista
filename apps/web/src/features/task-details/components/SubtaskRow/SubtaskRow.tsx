import { useTranslation } from 'react-i18next'
import { Select } from '@planista/ui-kit'
import type { Task } from '@/features/tasks/api/tasks'
import { Assignee } from '@/features/tasks/components/Assignee'
import { TaskDay } from '@/features/tasks/components/TaskDay'
import { TaskLink } from '@/features/tasks/components/TaskLink'
import { statuses, type Status } from '@/features/tasks/constants/task-fields'
import { useMoveTask } from '@/features/tasks/hooks/use-move-task'
import type { TaskLookups } from '@/features/tasks/hooks/use-task-lookups'
import classes from './SubtaskRow.module.css'

type Props = {
  subtask: Task
  lookups: TaskLookups
  today: string
}

/** A saved subtask: its title opens it, and its status changes in place. */
export const SubtaskRow = ({ subtask, lookups, today }: Props) => {
  const { t } = useTranslation()
  const moveTask = useMoveTask()

  return (
    <div className={classes.root}>
      <TaskLink taskId={subtask.id} className={classes.link}>
        {subtask.title}
      </TaskLink>
      <span className={classes.day}>
        <TaskDay task={subtask} today={today} />
      </span>
      <Select
        label={t('tasks.moveLabel', {
          status: t(`tasks.status.${subtask.status}`),
          title: subtask.title,
        })}
        options={statuses.map((status) => ({ value: status, label: t(`tasks.status.${status}`) }))}
        value={subtask.status}
        className={classes.status}
        classNames={{ label: classes.hiddenLabel, input: classes.statusInput }}
        // Only the statuses above can come back.
        onChange={(status) => void moveTask(subtask, status as Status)}
      />
      <Assignee
        person={subtask.assigneeId === null ? undefined : lookups.people.get(subtask.assigneeId)}
      />
    </div>
  )
}
