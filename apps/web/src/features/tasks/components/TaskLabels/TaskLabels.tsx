import clsx from 'clsx'
import { useTranslation } from 'react-i18next'
import { useFilters } from '@/features/filters/contexts/filters-context'
import { LabelChip } from '@/features/groups/components/LabelChip'
import type { Task } from '@/features/tasks/api/tasks'
import type { TaskLookups } from '@/features/tasks/hooks/use-task-lookups'
import classes from './TaskLabels.module.css'

// Beyond this many labels a task shows one fewer and counts the rest.
const labelLimit = 4

type Props = {
  task: Task
  lookups: TaskLookups
  className?: string
}

export const TaskLabels = ({ task, lookups, className }: Props) => {
  const { t } = useTranslation()
  const { filters } = useFilters()
  // The label filtered by comes first, so it never hides behind the count.
  const labels = lookups.labels
    .filter((label) => task.labelIds.includes(label.id))
    .sort((a, b) => Number(b.id === filters.labelId) - Number(a.id === filters.labelId))

  if (labels.length === 0) return null

  const shown = labels.length > labelLimit ? labels.slice(0, labelLimit - 1) : labels
  const rest = labels
    .slice(shown.length)
    .map(({ name }) => name)
    .join(', ')

  return (
    <span className={clsx(classes.root, className)}>
      {shown.map((label) => (
        <LabelChip key={label.id} label={label} />
      ))}
      {rest === '' ? null : (
        <span
          role="img"
          aria-label={t('tasks.moreLabels', { names: rest })}
          title={t('tasks.moreLabels', { names: rest })}
          className={classes.more}
        >
          +{labels.length - shown.length}
        </span>
      )}
    </span>
  )
}
