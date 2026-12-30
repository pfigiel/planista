import type { FormEvent, ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Icon } from '@planista/ui-kit'
import type { Task } from '@/features/tasks/api/tasks'
import { SubtaskProgress } from '@/features/tasks/components/SubtaskProgress'
import classes from './SubtaskList.module.css'

type Props = {
  /** Saved subtasks, whose progress shows beside the heading. */
  progress: Task[]
  rows: ReactNode
  /** What is typed in the field, kept by the caller: a new task saves it with the rest. */
  pending: string
  onPendingChange: (pending: string) => void
  onAdd: (title: string) => void
}

/** A task's subtasks, and a field that adds one on Enter. */
export const SubtaskList = ({ progress, rows, pending, onPendingChange, onAdd }: Props) => {
  const { t } = useTranslation()

  const add = (event: FormEvent) => {
    event.preventDefault()

    if (pending.trim() === '') return

    onAdd(pending.trim())
    onPendingChange('')
  }

  return (
    <section className={classes.root}>
      <div className={classes.heading}>
        <h3 className={classes.title}>{t('taskDetails.subtasks')}</h3>
        {progress.length === 0 ? null : (
          <SubtaskProgress
            subtasks={progress}
            classNames={{ root: classes.progress, brick: classes.brick }}
          />
        )}
      </div>
      <div data-surface className={classes.box}>
        {rows}
        <form className={classes.add} onSubmit={add}>
          <label className={classes.addLabel}>
            <Icon name="plus" />
            <input
              aria-label={t('taskDetails.addSubtask')}
              placeholder={t('taskDetails.addSubtask')}
              value={pending}
              className={classes.addInput}
              onChange={(event) => onPendingChange(event.currentTarget.value)}
            />
          </label>
        </form>
      </div>
    </section>
  )
}
