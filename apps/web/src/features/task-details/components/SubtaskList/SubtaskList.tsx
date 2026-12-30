import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Icon, Select } from '@planista/ui-kit'
import { useAddSubtask } from '@/features/task-details/hooks/use-add-subtask'
import type { Task } from '@/features/tasks/api/tasks'
import { Assignee } from '@/features/tasks/components/Assignee'
import { SubtaskProgress } from '@/features/tasks/components/SubtaskProgress'
import { TaskDay } from '@/features/tasks/components/TaskDay'
import { TaskLink } from '@/features/tasks/components/TaskLink'
import { statuses, type Status } from '@/features/tasks/constants/task-fields'
import { useMoveTask } from '@/features/tasks/hooks/use-move-task'
import type { TaskLookups } from '@/features/tasks/hooks/use-task-lookups'
import classes from './SubtaskList.module.css'

type Props = {
  task: Task
  lookups: TaskLookups
  today: string
}

/** A task's subtasks, each opening its own details, and a field that adds one on Enter. */
export const SubtaskList = ({ task, lookups, today }: Props) => {
  const { t } = useTranslation()
  const moveTask = useMoveTask()
  const addSubtask = useAddSubtask()
  const [title, setTitle] = useState('')
  const subtasks = lookups.subtasks.get(task.id) ?? []

  const add = (event: FormEvent) => {
    event.preventDefault()

    if (title.trim() === '') return

    addSubtask.mutate({ parentId: task.id, title: title.trim() })
    setTitle('')
  }

  return (
    <section className={classes.root}>
      <div className={classes.heading}>
        <h3 className={classes.title}>{t('taskDetails.subtasks')}</h3>
        {subtasks.length === 0 ? null : (
          <SubtaskProgress
            subtasks={subtasks}
            classNames={{ root: classes.progress, brick: classes.brick }}
          />
        )}
      </div>
      <div data-surface className={classes.box}>
        {subtasks.map((subtask) => (
          <div key={subtask.id} className={classes.row}>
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
              options={statuses.map((status) => ({
                value: status,
                label: t(`tasks.status.${status}`),
              }))}
              value={subtask.status}
              className={classes.status}
              classNames={{ label: classes.hiddenLabel, input: classes.statusInput }}
              // Only the statuses above can come back.
              onChange={(status) => void moveTask(subtask, status as Status)}
            />
            <Assignee
              person={
                subtask.assigneeId === null ? undefined : lookups.people.get(subtask.assigneeId)
              }
            />
          </div>
        ))}
        <form className={classes.add} onSubmit={add}>
          <label className={classes.addLabel}>
            <Icon name="plus" />
            <input
              aria-label={t('taskDetails.addSubtask')}
              placeholder={t('taskDetails.addSubtask')}
              value={title}
              className={classes.addInput}
              onChange={(event) => setTitle(event.currentTarget.value)}
            />
          </label>
        </form>
      </div>
    </section>
  )
}
