import { useSuspenseQuery } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { DateField, Icon, Select } from '@planista/ui-kit'
import { LabelChip } from '@/features/groups/components/LabelChip'
import { ProjectName } from '@/features/groups/components/ProjectName'
import { peopleQuery } from '@/features/people/api/people'
import { LabelPicker, ProjectPicker } from '@/features/task-details/components/GroupPickers'
import { RepeatField } from '@/features/task-details/components/RepeatField'
import { movedRepeatOf } from '@/features/task-details/utils/repeat-of'
import type { Task, TaskChange } from '@/features/tasks/api/tasks'
import { Assignee } from '@/features/tasks/components/Assignee'
import { PriorityBars } from '@/features/tasks/components/PriorityBars'
import {
  priorityRanks,
  statuses,
  type Priority,
  type Status,
} from '@/features/tasks/constants/task-fields'
import type { TaskLookups } from '@/features/tasks/hooks/use-task-lookups'
import { dayOf } from '@/features/tasks/utils/day-of'
import { formatDay } from '@/locales/format-day'
import classes from './TaskProperties.module.css'

// The option for a task nobody is assigned to; people's ids are never empty.
const nobody = ''

// Highest first, the way the bars read.
const priorities = (Object.keys(priorityRanks) as Priority[]).reverse()

type Props = {
  task: Task
  lookups: TaskLookups
  onChange: (change: TaskChange) => void
  onStatusChange: (status: Status) => void
}

/** The task's fields, each saved the moment it changes. */
export const TaskProperties = ({ task, lookups, onChange, onStatusChange }: Props) => {
  const { t } = useTranslation()
  const { data: people } = useSuspenseQuery(peopleQuery)
  const parent = task.parentId === null ? undefined : lookups.tasks.get(task.parentId)
  const project = parent?.projectId == null ? undefined : lookups.projects.get(parent.projectId)
  const person = task.assigneeId === null ? undefined : lookups.people.get(task.assigneeId)

  // A repeating task always has a deadline, and its schedule moves with it.
  const changeDeadline = (deadline: string | null) =>
    onChange(
      deadline === null || task.repeat === null
        ? { deadline }
        : { deadline, repeat: movedRepeatOf(task.repeat, deadline) },
    )

  const row = (caption: string, field: ReactNode) => (
    <div className={classes.row}>
      <div aria-hidden="true" className={classes.caption}>
        {caption}
      </div>
      {field}
    </div>
  )

  return (
    <div className={classes.root}>
      {row(
        t('taskDetails.status'),
        <Select
          label={t('taskDetails.status')}
          options={statuses.map((status) => ({
            value: status,
            label: t(`tasks.status.${status}`),
          }))}
          value={task.status}
          classNames={{ label: classes.hiddenLabel }}
          // Only the statuses above can come back.
          onChange={(status) => onStatusChange(status as Status)}
        />,
      )}
      {task.status === 'done' && task.finishedAt !== null
        ? row(
            t('tasks.finished'),
            <span className={classes.value}>
              <Icon name="check" />
              {formatDay(dayOf(new Date(task.finishedAt)))}
            </span>,
          )
        : null}
      {row(
        t('taskDetails.person'),
        <Select
          label={t('taskDetails.person')}
          options={[
            { value: nobody, label: t('tasks.unassigned') },
            ...people.map(({ id, name }) => ({ value: id, label: name })),
          ]}
          value={task.assigneeId ?? nobody}
          icon={
            <span className={classes.person}>
              <Assignee person={person} />
            </span>
          }
          classNames={{ label: classes.hiddenLabel }}
          onChange={(id) => onChange({ assigneeId: id === nobody ? null : id })}
        />,
      )}
      {row(
        t('taskDetails.priority'),
        <Select
          label={t('taskDetails.priority')}
          options={priorities.map((priority) => ({
            value: priority,
            label: t(`taskDetails.priorities.${priority}`),
          }))}
          value={task.priority}
          icon={<PriorityBars priority={task.priority} finished={false} />}
          classNames={{ label: classes.hiddenLabel }}
          // Only the priorities above can come back.
          onChange={(priority) => onChange({ priority: priority as Priority })}
        />,
      )}
      {row(
        t('taskDetails.deadline'),
        <DateField
          label={t('taskDetails.deadline')}
          value={task.deadline}
          text={task.deadline === null ? t('taskDetails.noDeadline') : formatDay(task.deadline)}
          clearLabel={task.repeat === null ? t('taskDetails.clearDeadline') : undefined}
          onChange={changeDeadline}
        />,
      )}
      {parent === undefined ? (
        <>
          {row(
            t('tasks.project'),
            <ProjectPicker
              projectId={task.projectId}
              labelClassName={classes.hiddenLabel}
              onChange={(projectId) => onChange({ projectId })}
            />,
          )}
          {row(
            t('taskDetails.labels'),
            <LabelPicker
              labelIds={task.labelIds}
              labelClassName={classes.hiddenLabel}
              onChange={(labelIds) => onChange({ labelIds })}
            />,
          )}
          {row(
            t('taskDetails.repeat.label'),
            <RepeatField
              repeat={task.repeat}
              deadline={task.deadline}
              labelClassName={classes.hiddenLabel}
              onChange={(repeat, deadline) => onChange({ repeat, ...(deadline && { deadline }) })}
            />,
          )}
        </>
      ) : (
        <>
          {row(
            t('tasks.project'),
            <span className={classes.value}>
              {project === undefined ? t('taskDetails.none') : <ProjectName project={project} />}
            </span>,
          )}
          {row(
            t('taskDetails.labels'),
            <span className={classes.value}>
              {parent.labelIds.length === 0
                ? t('taskDetails.none')
                : lookups.labels
                    .filter((label) => parent.labelIds.includes(label.id))
                    .map((label) => <LabelChip key={label.id} label={label} />)}
            </span>,
          )}
          <p className={classes.note}>{t('taskDetails.fromParent')}</p>
        </>
      )}
    </div>
  )
}
