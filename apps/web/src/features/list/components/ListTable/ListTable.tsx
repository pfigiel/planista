import clsx from 'clsx'
import { useTranslation } from 'react-i18next'
import { Icon, Select } from '@planista/ui-kit'
import { ProjectName } from '@/features/groups/components/ProjectName'
import { DoneHeading } from '@/features/list/components/DoneHeading'
import type { ListRow } from '@/features/list/utils/list-rows-of'
import { Assignee } from '@/features/tasks/components/Assignee'
import { PriorityBars } from '@/features/tasks/components/PriorityBars'
import { SubtaskProgress } from '@/features/tasks/components/SubtaskProgress'
import { TaskDay } from '@/features/tasks/components/TaskDay'
import { TaskLabels } from '@/features/tasks/components/TaskLabels'
import { TaskLink } from '@/features/tasks/components/TaskLink'
import { statuses, type Status } from '@/features/tasks/constants/task-fields'
import { useMoveTask } from '@/features/tasks/hooks/use-move-task'
import type { TaskLookups } from '@/features/tasks/hooks/use-task-lookups'
import { repeatTextOf } from '@/features/tasks/utils/repeat-text-of'
import classes from './ListTable.module.css'

type Props = {
  open: ListRow[]
  finished: ListRow[]
  lookups: TaskLookups
  today: string
  doneEmptyText: string
}

/** Every task in one table on a wide screen, the finished ones in a section of their own. */
export const ListTable = ({ open, finished, lookups, today, doneEmptyText }: Props) => {
  const { t } = useTranslation()
  const moveTask = useMoveTask()
  const statusOptions = statuses.map((status) => ({
    value: status,
    label: t(`tasks.status.${status}`),
  }))

  const rowOf = ({ task, subtask, matched }: ListRow) => {
    const project = task.projectId === null ? undefined : lookups.projects.get(task.projectId)
    const person = task.assigneeId === null ? undefined : lookups.people.get(task.assigneeId)
    const subtasks = subtask ? [] : (lookups.subtasks.get(task.id) ?? [])
    const hasMeta = project !== undefined || subtasks.length > 0 || task.commentCount > 0

    return (
      <div
        key={task.id}
        role="row"
        className={clsx(classes.row, subtask && classes.subtask, !matched && classes.unmatched)}
      >
        <div role="cell" className={classes.titleCell}>
          <TaskLink taskId={task.id} className={classes.title}>
            {task.title}
          </TaskLink>
          {hasMeta ? (
            <span className={classes.meta}>
              {project === undefined || subtask ? null : <ProjectName project={project} />}
              {subtasks.length === 0 ? null : (
                <SubtaskProgress subtasks={subtasks} classNames={{ brick: classes.brick }} />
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
            </span>
          ) : null}
        </div>
        <div role="cell" className={classes.labelsCell}>
          <TaskLabels task={task} lookups={lookups} />
        </div>
        <div role="cell" className={classes.raised}>
          <Select
            label={t('tasks.moveLabel', {
              status: t(`tasks.status.${task.status}`),
              title: task.title,
            })}
            options={statusOptions}
            value={task.status}
            classNames={{ label: classes.hiddenLabel, input: classes.status }}
            // Only the statuses above can come back.
            onChange={(status) => void moveTask(task, status as Status)}
          />
        </div>
        <div role="cell">
          <PriorityBars priority={task.priority} finished={task.status === 'done'} />
        </div>
        <div role="cell" className={classes.dayCell}>
          <TaskDay task={task} today={today} />
          {task.repeat === null ? null : (
            <span className={classes.item}>
              <Icon name="repeat" />
              {repeatTextOf(task.repeat, t)}
            </span>
          )}
        </div>
        <div role="cell">
          <Assignee person={person} />
        </div>
      </div>
    )
  }

  return (
    <div data-surface role="table" aria-label={t('list.title')} className={classes.root}>
      <div role="row" className={classes.head}>
        <div role="columnheader" className={classes.titleHead}>
          {t('list.columns.task')}
        </div>
        <div role="columnheader">{t('list.columns.labels')}</div>
        <div role="columnheader">{t('list.columns.status')}</div>
        <div role="columnheader">{t('list.columns.priority')}</div>
        <div role="columnheader">{t('list.columns.day')}</div>
        <div role="columnheader">{t('list.columns.person')}</div>
      </div>
      <div role="rowgroup">
        {open.map(rowOf)}
        {open.length === 0 ? <p className={classes.empty}>{t('list.empty')}</p> : null}
      </div>
      <DoneHeading count={finished.filter(({ subtask }) => !subtask).length} />
      <div role="rowgroup" aria-label={t('tasks.status.done')}>
        {finished.map(rowOf)}
        {finished.length === 0 ? <p className={classes.empty}>{doneEmptyText}</p> : null}
      </div>
    </div>
  )
}
