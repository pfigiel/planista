import clsx from 'clsx'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Icon, useDisclosure } from '@planista/ui-kit'
import { ProjectName } from '@/features/groups/components/ProjectName'
import { DoneHeading } from '@/features/list/components/DoneHeading'
import type { ListRow } from '@/features/list/utils/list-rows-of'
import type { Task } from '@/features/tasks/api/tasks'
import { Assignee } from '@/features/tasks/components/Assignee'
import { PriorityBars } from '@/features/tasks/components/PriorityBars'
import { StatusButton } from '@/features/tasks/components/StatusButton'
import { StatusSheet } from '@/features/tasks/components/StatusSheet'
import { SubtaskProgress } from '@/features/tasks/components/SubtaskProgress'
import { TaskDay } from '@/features/tasks/components/TaskDay'
import { TaskLink } from '@/features/tasks/components/TaskLink'
import type { TaskLookups } from '@/features/tasks/hooks/use-task-lookups'
import { repeatTextOf } from '@/features/tasks/utils/repeat-text-of'
import classes from './ListRows.module.css'

type Props = {
  open: ListRow[]
  finished: ListRow[]
  lookups: TaskLookups
  today: string
  doneEmptyText: string
}

/** The list on a phone: shorter rows, each with a status button opening a panel of statuses. */
export const ListRows = ({ open, finished, lookups, today, doneEmptyText }: Props) => {
  const { t } = useTranslation()
  const [moveOpened, move] = useDisclosure(false)
  // Kept after the panel closes, so its text stays while it slides away.
  const [moving, setMoving] = useState<Task>()

  const openMove = (task: Task) => {
    setMoving(task)
    move.open()
  }

  const rowOf = ({ task, subtask, matched }: ListRow) => {
    const project = task.projectId === null ? undefined : lookups.projects.get(task.projectId)
    const person = task.assigneeId === null ? undefined : lookups.people.get(task.assigneeId)
    const subtasks = subtask ? [] : (lookups.subtasks.get(task.id) ?? [])
    const repeat = task.repeat === null ? undefined : repeatTextOf(task.repeat, t)

    return (
      <article
        key={task.id}
        className={clsx(classes.row, subtask && classes.subtask, !matched && classes.unmatched)}
      >
        <div className={classes.top}>
          <h3 className={classes.title}>
            <TaskLink taskId={task.id} className={classes.open}>
              {task.title}
            </TaskLink>
          </h3>
          <PriorityBars priority={task.priority} finished={task.status === 'done'} />
        </div>
        {project === undefined || subtask ? null : (
          <div className={classes.meta}>
            <ProjectName project={project} />
          </div>
        )}
        {subtasks.length === 0 ? null : <SubtaskProgress subtasks={subtasks} />}
        <div className={classes.foot}>
          <StatusButton task={task} onClick={() => openMove(task)} />
          <TaskDay task={task} today={today} />
          {repeat === undefined ? null : (
            <span role="img" aria-label={repeat} title={repeat} className={classes.repeat}>
              <Icon name="repeat" />
            </span>
          )}
          <span className={classes.end}>
            <Assignee person={person} />
          </span>
        </div>
      </article>
    )
  }

  return (
    <>
      <div data-surface aria-label={t('list.title')} className={classes.root}>
        {open.map(rowOf)}
        {open.length === 0 ? <p className={classes.empty}>{t('list.empty')}</p> : null}
        <DoneHeading count={finished.filter(({ subtask }) => !subtask).length} />
        {finished.map(rowOf)}
        {finished.length === 0 ? <p className={classes.empty}>{doneEmptyText}</p> : null}
      </div>
      <StatusSheet opened={moveOpened} task={moving} onClose={move.close} />
    </>
  )
}
