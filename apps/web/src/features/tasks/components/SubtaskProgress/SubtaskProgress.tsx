import clsx from 'clsx'
import { useTranslation } from 'react-i18next'
import type { Task } from '@/features/tasks/api/tasks'
import classes from './SubtaskProgress.module.css'

type Props = {
  subtasks: Task[]
  /** Slots for the list, whose bricks keep a fixed width instead of filling the row. */
  classNames?: { root?: string; brick?: string }
}

/** One brick per subtask, the finished ones first and filled. */
export const SubtaskProgress = ({ subtasks, classNames }: Props) => {
  const { t } = useTranslation()
  const finished = subtasks.filter((subtask) => subtask.status === 'done').length
  const label = t('tasks.progress', { done: finished, total: subtasks.length })

  return (
    <span role="img" aria-label={label} className={clsx(classes.root, classNames?.root)}>
      <span className={classes.bricks}>
        {subtasks.map((subtask, index) => (
          <span
            key={subtask.id}
            className={clsx(classes.brick, index < finished && classes.done, classNames?.brick)}
          />
        ))}
      </span>
      {finished}/{subtasks.length}
    </span>
  )
}
