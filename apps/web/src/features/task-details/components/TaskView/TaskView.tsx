import { useNavigate } from '@tanstack/react-router'
import { useEffect, useEffectEvent, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Icon, LinkButton, useConfirm } from '@planista/ui-kit'
import { SavedComments } from '@/features/comments/components/SavedComments'
import { SavedLinks } from '@/features/links/components/SavedLinks'
import { DescriptionField } from '@/features/task-details/components/DescriptionField'
import { SubtaskList } from '@/features/task-details/components/SubtaskList'
import { SubtaskRow } from '@/features/task-details/components/SubtaskRow'
import { TaskLayout } from '@/features/task-details/components/TaskLayout'
import { TaskProperties } from '@/features/task-details/components/TaskProperties'
import { TitleField } from '@/features/task-details/components/TitleField'
import { useAddSubtask } from '@/features/task-details/hooks/use-add-subtask'
import { useDeleteTask } from '@/features/task-details/hooks/use-delete-task'
import type { Task, TaskChange } from '@/features/tasks/api/tasks'
import { useChangeTask } from '@/features/tasks/api/use-change-task'
import { TaskLink } from '@/features/tasks/components/TaskLink'
import { useMoveTask } from '@/features/tasks/hooks/use-move-task'
import { useTaskLookups } from '@/features/tasks/hooks/use-task-lookups'
import { dayOf } from '@/features/tasks/utils/day-of'
import classes from './TaskView.module.css'

type Props = {
  task: Task
  /** The view's name, read out for the window or the page. */
  label: string
  onClose: () => void
}

/** A saved task: every field, subtask, link and comment saved the moment it changes. */
export const TaskView = ({ task, label, onClose }: Props) => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const confirm = useConfirm()
  const lookups = useTaskLookups()
  const changeTask = useChangeTask()
  const moveTask = useMoveTask()
  const deleteTask = useDeleteTask()
  const addSubtask = useAddSubtask()
  const [description, setDescription] = useState(task.description)
  const [pendingSubtask, setPendingSubtask] = useState('')
  const parent = task.parentId === null ? undefined : lookups.tasks.get(task.parentId)
  const subtasks = lookups.subtasks.get(task.id) ?? []
  const today = dayOf(new Date())

  const change = (taskChange: TaskChange) => changeTask.mutate({ id: task.id, change: taskChange })

  const saveDescription = () => {
    if (description !== task.description) change({ description })
  }

  // Escape or the browser's back button closes the task without the field losing focus first.
  const saveOnClose = useEffectEvent(saveDescription)
  useEffect(() => () => saveOnClose(), [])

  const remove = async () => {
    const confirmed = await confirm({
      title: t(
        parent === undefined ? 'taskDetails.delete.title' : 'taskDetails.delete.subtaskTitle',
      ),
      text:
        subtasks.length === 0
          ? t('taskDetails.delete.text')
          : t('taskDetails.delete.withSubtasks', { count: subtasks.length }),
      yes: t('taskDetails.delete.yes'),
      no: t('tasks.cancel'),
    })

    if (!confirmed) return

    deleteTask.mutate(task.id)

    // A deleted subtask leaves its parent open in its place.
    if (parent === undefined) onClose()
    else
      void navigate({
        to: '.',
        search: (previous) => ({ ...previous, task: parent.id }),
        replace: true,
      })
  }

  return (
    <TaskLayout
      label={label}
      top={
        parent === undefined ? undefined : (
          <TaskLink taskId={parent.id} className={classes.parent}>
            <Icon name="subtask" />
            <span className={classes.parentTitle}>{parent.title}</span>
          </TaskLink>
        )
      }
      title={<TitleField title={task.title} onSave={(title) => change({ title })} />}
      main={
        <>
          <DescriptionField
            value={description}
            onChange={setDescription}
            onBlur={saveDescription}
          />
          {parent === undefined ? (
            <SubtaskList
              progress={subtasks}
              rows={subtasks.map((subtask) => (
                <SubtaskRow key={subtask.id} subtask={subtask} lookups={lookups} today={today} />
              ))}
              pending={pendingSubtask}
              onPendingChange={setPendingSubtask}
              onAdd={(title) => addSubtask.mutate({ parentId: task.id, title })}
            />
          ) : null}
          <SavedLinks task={task} lookups={lookups} />
          <SavedComments taskId={task.id} lookups={lookups} />
        </>
      }
      properties={
        <>
          <TaskProperties
            task={task}
            lookups={lookups}
            onChange={change}
            onStatusChange={(status) => void moveTask(task, status)}
          />
          <div className={classes.danger}>
            <LinkButton onClick={() => void remove()}>
              <span className={classes.delete}>
                <Icon name="trash" />
                {t(parent === undefined ? 'taskDetails.delete.task' : 'taskDetails.delete.subtask')}
              </span>
            </LinkButton>
          </div>
        </>
      }
      onClose={onClose}
    />
  )
}
