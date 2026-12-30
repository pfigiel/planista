import clsx from 'clsx'
import type { DragEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Icon } from '@planista/ui-kit'
import { ProjectName } from '@/features/groups/components/ProjectName'
import type { Task } from '@/features/tasks/api/tasks'
import { Assignee } from '@/features/tasks/components/Assignee'
import { PriorityBars } from '@/features/tasks/components/PriorityBars'
import { StatusButton } from '@/features/tasks/components/StatusButton'
import { SubtaskProgress } from '@/features/tasks/components/SubtaskProgress'
import { TaskDay } from '@/features/tasks/components/TaskDay'
import { TaskLabels } from '@/features/tasks/components/TaskLabels'
import { TaskLink } from '@/features/tasks/components/TaskLink'
import type { TaskLookups } from '@/features/tasks/hooks/use-task-lookups'
import { repeatTextOf } from '@/features/tasks/utils/repeat-text-of'
import { shownDayOf } from '@/features/tasks/utils/shown-day-of'
import classes from './TaskCard.module.css'

type Props = {
  task: Task
  lookups: TaskLookups
  /** YYYY-MM-DD, where the person is. */
  today: string
  /** Dragged to another column on a wide screen. */
  dragging?: boolean
  onDragStart?: (event: DragEvent) => void
  onDragEnd?: () => void
  /** Given on a phone, where the card carries its own status button instead of being dragged. */
  onMove?: () => void
}

export const TaskCard = ({
  task,
  lookups,
  today,
  dragging,
  onDragStart,
  onDragEnd,
  onMove,
}: Props) => {
  const { t } = useTranslation()
  const parent = task.parentId === null ? undefined : lookups.tasks.get(task.parentId)
  const project = task.projectId === null ? undefined : lookups.projects.get(task.projectId)
  const person = task.assigneeId === null ? undefined : lookups.people.get(task.assigneeId)
  const subtasks = lookups.subtasks.get(task.id) ?? []
  const day = shownDayOf(task)
  const hasWhen = day !== null || task.repeat !== null || task.commentCount > 0
  // With nothing else beside it, the avatar moves up beside the date instead of taking a row alone.
  const compact =
    onMove === undefined &&
    task.labelIds.length === 0 &&
    task.repeat === null &&
    task.commentCount === 0 &&
    day !== null

  const assignee = <Assignee person={person} />
  const labels = <TaskLabels task={task} lookups={lookups} className={classes.labels} />

  return (
    <article
      data-surface
      draggable={onDragStart !== undefined}
      data-dragging={dragging || undefined}
      className={clsx(classes.root, onMove !== undefined && classes.phone)}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
    >
      {parent === undefined ? null : (
        <div className={classes.parent}>
          <Icon name="subtask" />
          <span className={classes.parentTitle}>{parent.title}</span>
        </div>
      )}
      <div className={classes.top}>
        <h3 className={classes.title}>
          <TaskLink taskId={task.id} className={classes.open}>
            {task.title}
          </TaskLink>
        </h3>
        <PriorityBars priority={task.priority} finished={task.status === 'done'} />
      </div>
      {project === undefined || parent !== undefined ? null : (
        <div className={classes.meta}>
          <ProjectName project={project} />
        </div>
      )}
      {subtasks.length === 0 ? null : <SubtaskProgress subtasks={subtasks} />}
      {hasWhen ? (
        <div className={classes.when}>
          <TaskDay task={task} today={today} />
          {task.repeat === null ? null : (
            <span className={classes.item}>
              <Icon name="repeat" />
              {repeatTextOf(task.repeat, t)}
            </span>
          )}
          {task.commentCount === 0 ? null : (
            <span
              aria-label={t('tasks.comments', { count: task.commentCount })}
              className={classes.item}
            >
              <Icon name="comment" />
              {task.commentCount}
            </span>
          )}
          {compact ? <span className={classes.end}>{assignee}</span> : null}
        </div>
      ) : null}
      {onMove === undefined ? (
        compact ? null : (
          <div className={classes.foot}>
            {task.labelIds.length === 0 ? <span /> : labels}
            {assignee}
          </div>
        )
      ) : (
        <>
          {labels}
          <div className={classes.foot}>
            <StatusButton task={task} onClick={onMove} />
            {assignee}
          </div>
        </>
      )}
    </article>
  )
}
