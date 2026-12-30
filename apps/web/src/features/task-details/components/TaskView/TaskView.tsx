import { useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Icon, IconButton, LinkButton, Textarea, useConfirm, useDesktop } from '@planista/ui-kit'
import { CommentList } from '@/features/comments/components/CommentList'
import { LinkList } from '@/features/links/components/LinkList'
import { SubtaskList } from '@/features/task-details/components/SubtaskList'
import { TaskProperties } from '@/features/task-details/components/TaskProperties'
import { TitleField } from '@/features/task-details/components/TitleField'
import { useDeleteTask } from '@/features/task-details/hooks/use-delete-task'
import type { Task } from '@/features/tasks/api/tasks'
import { useChangeTask } from '@/features/tasks/api/use-change-task'
import { TaskLink } from '@/features/tasks/components/TaskLink'
import { useTaskLookups } from '@/features/tasks/hooks/use-task-lookups'
import { dayOf } from '@/features/tasks/utils/day-of'
import classes from './TaskView.module.css'

type Props = {
  task: Task
  /** The view's name, read out for the window or the page. */
  label: string
  onClose: () => void
}

/** Everything about one task: its title and description, subtasks, and fields to the side. */
export const TaskView = ({ task, label, onClose }: Props) => {
  const { t } = useTranslation()
  const desktop = useDesktop()
  const navigate = useNavigate()
  const confirm = useConfirm()
  const lookups = useTaskLookups()
  const changeTask = useChangeTask()
  const deleteTask = useDeleteTask()
  const [description, setDescription] = useState(task.description)
  const parent = task.parentId === null ? undefined : lookups.tasks.get(task.parentId)
  const subtaskCount = lookups.subtasks.get(task.id)?.length ?? 0
  const today = dayOf(new Date())

  const saveDescription = () => {
    if (description !== task.description)
      changeTask.mutate({ id: task.id, change: { description } })
  }

  const remove = async () => {
    const confirmed = await confirm({
      title: t(
        parent === undefined ? 'taskDetails.delete.title' : 'taskDetails.delete.subtaskTitle',
      ),
      text:
        subtaskCount === 0
          ? t('taskDetails.delete.text')
          : t('taskDetails.delete.withSubtasks', { count: subtaskCount }),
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
        search: (previous) => ({ ...previous, zadanie: parent.id }),
        replace: true,
      })
  }

  const main = (
    <>
      <section className={classes.section}>
        <h3 className={classes.heading}>{t('taskDetails.description')}</h3>
        <Textarea
          label={t('taskDetails.description')}
          hiddenLabel
          placeholder={t('taskDetails.descriptionPlaceholder')}
          value={description}
          classNames={{ input: classes.description }}
          onChange={setDescription}
          onBlur={saveDescription}
        />
      </section>
      {parent === undefined ? <SubtaskList task={task} lookups={lookups} today={today} /> : null}
      <LinkList task={task} lookups={lookups} />
      <CommentList taskId={task.id} lookups={lookups} />
    </>
  )

  const properties = (
    <>
      <TaskProperties task={task} lookups={lookups} />
      <div className={classes.danger}>
        <LinkButton onClick={() => void remove()}>
          <span className={classes.delete}>
            <Icon name="trash" />
            {t(parent === undefined ? 'taskDetails.delete.task' : 'taskDetails.delete.subtask')}
          </span>
        </LinkButton>
      </div>
    </>
  )

  const parentLink =
    parent === undefined ? null : (
      <TaskLink taskId={parent.id} className={classes.parent}>
        <Icon name="subtask" />
        <span className={classes.parentTitle}>{parent.title}</span>
      </TaskLink>
    )

  if (!desktop)
    return (
      <main aria-label={label} className={classes.page}>
        <div className={classes.top}>
          <IconButton label={t('taskDetails.back')} icon="back" onClick={onClose} />
          {parentLink}
        </div>
        <TitleField task={task} />
        <div data-surface className={classes.card}>
          {properties}
        </div>
        {main}
      </main>
    )

  return (
    <div className={classes.window}>
      <div className={classes.main}>
        {parentLink}
        <TitleField task={task} />
        {main}
      </div>
      <aside data-surface aria-label={t('taskDetails.properties')} className={classes.aside}>
        {properties}
      </aside>
    </div>
  )
}
