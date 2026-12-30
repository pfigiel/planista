import clsx from 'clsx'
import type { DragEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Icon } from '@planista/ui-kit'
import { useFilters } from '@/features/filters/contexts/filters-context'
import { LabelChip } from '@/features/groups/components/LabelChip'
import { ProjectName } from '@/features/groups/components/ProjectName'
import type { Task } from '@/features/tasks/api/tasks'
import { Assignee } from '@/features/tasks/components/Assignee'
import { PriorityBars } from '@/features/tasks/components/PriorityBars'
import type { TaskLookups } from '@/features/tasks/hooks/use-task-lookups'
import { dayOf } from '@/features/tasks/utils/day-of'
import { repeatTextOf } from '@/features/tasks/utils/repeat-text-of'
import { formatDay } from '@/locales/format-day'
import classes from './TaskCard.module.css'

// Beyond this many labels a card shows one fewer and counts the rest.
const labelLimit = 4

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
  const { filters } = useFilters()
  const parent = task.parentId === null ? undefined : lookups.tasks.get(task.parentId)
  const project = task.projectId === null ? undefined : lookups.projects.get(task.projectId)
  const person = task.assigneeId === null ? undefined : lookups.people.get(task.assigneeId)
  const subtasks = lookups.subtasks.get(task.id) ?? []
  const finishedSubtasks = subtasks.filter((subtask) => subtask.status === 'done').length
  // The label filtered by comes first, so it never hides behind the count.
  const labels = lookups.labels
    .filter((label) => task.labelIds.includes(label.id))
    .sort((a, b) => Number(b.id === filters.labelId) - Number(a.id === filters.labelId))
  const shownLabels = labels.length > labelLimit ? labels.slice(0, labelLimit - 1) : labels
  const hiddenLabels = labels.slice(shownLabels.length)
  const finished = task.status === 'done'
  const day =
    finished && task.finishedAt !== null ? dayOf(new Date(task.finishedAt)) : task.deadline
  const late = !finished && task.deadline !== null && task.deadline < today
  const hasWhen = day !== null || task.repeat !== null || task.commentCount > 0
  // With nothing else beside it, the avatar moves up beside the date instead of taking a row alone.
  const compact =
    onMove === undefined &&
    labels.length === 0 &&
    task.repeat === null &&
    task.commentCount === 0 &&
    day !== null

  const assignee = <Assignee person={person} />

  const labelChips =
    labels.length === 0 ? null : (
      <span className={classes.labels}>
        {shownLabels.map((label) => (
          <LabelChip key={label.id} label={label} />
        ))}
        {hiddenLabels.length === 0 ? null : (
          <span
            role="img"
            aria-label={t('tasks.moreLabels', {
              names: hiddenLabels.map(({ name }) => name).join(', '),
            })}
            title={t('tasks.moreLabels', {
              names: hiddenLabels.map(({ name }) => name).join(', '),
            })}
            className={classes.more}
          >
            +{hiddenLabels.length}
          </span>
        )}
      </span>
    )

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
        <h3 className={classes.title}>{task.title}</h3>
        <PriorityBars priority={task.priority} finished={finished} />
      </div>
      {project === undefined || parent !== undefined ? null : (
        <div className={classes.meta}>
          <ProjectName project={project} />
        </div>
      )}
      {subtasks.length === 0 ? null : (
        <div className={classes.progress}>
          <span className={classes.bricks}>
            {subtasks.map((subtask, index) => (
              <span
                key={subtask.id}
                className={clsx(classes.brick, index < finishedSubtasks && classes.brickDone)}
              />
            ))}
          </span>
          <span
            aria-label={t('tasks.progress', { done: finishedSubtasks, total: subtasks.length })}
          >
            {finishedSubtasks}/{subtasks.length}
          </span>
        </div>
      )}
      {hasWhen ? (
        <div className={classes.when}>
          {day === null ? null : (
            <span className={clsx(classes.day, late && classes.late)}>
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
          )}
          {task.repeat === null ? null : (
            <span className={classes.day}>
              <Icon name="repeat" />
              {repeatTextOf(task.repeat, t)}
            </span>
          )}
          {task.commentCount === 0 ? null : (
            <span
              aria-label={t('tasks.comments', { count: task.commentCount })}
              className={classes.day}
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
            {labelChips ?? <span />}
            {assignee}
          </div>
        )
      ) : (
        <>
          {labelChips}
          <div className={classes.foot}>
            <button
              type="button"
              aria-haspopup="dialog"
              aria-label={t('board.moveLabel', {
                status: t(`tasks.status.${task.status}`),
                title: task.title,
              })}
              className={classes.status}
              onClick={onMove}
            >
              <span className={classes.statusBox}>
                {t(`tasks.status.${task.status}`)}
                <Icon name="chevronDown" />
              </span>
            </button>
            {assignee}
          </div>
        </>
      )}
    </article>
  )
}
