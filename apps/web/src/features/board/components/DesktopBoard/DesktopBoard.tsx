import clsx from 'clsx'
import { useState, type DragEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { TaskCard } from '@/features/board/components/TaskCard'
import type { BoardColumn } from '@/features/board/utils/board-columns-of'
import { DoneWindowSelect } from '@/features/filters/components/DoneWindowSelect'
import { useChangeStatus } from '@/features/tasks/api/use-change-status'
import type { Status } from '@/features/tasks/constants/task-fields'
import type { TaskLookups } from '@/features/tasks/hooks/use-task-lookups'
import classes from './DesktopBoard.module.css'

type Props = {
  columns: BoardColumn[]
  lookups: TaskLookups
  today: string
  emptyTextOf: (status: Status) => string
}

/** Five columns side by side; a card dragged to another column takes its status. */
export const DesktopBoard = ({ columns, lookups, today, emptyTextOf }: Props) => {
  const { t } = useTranslation()
  const changeStatus = useChangeStatus()
  const [dragged, setDragged] = useState<number>()
  const [over, setOver] = useState<Status>()

  const startDrag = (id: number) => (event: DragEvent) => {
    event.dataTransfer.setData('text/plain', String(id))
    event.dataTransfer.effectAllowed = 'move'
    setDragged(id)
  }

  const endDrag = () => {
    setDragged(undefined)
    setOver(undefined)
  }

  const dragOver = (status: Status) => (event: DragEvent) => {
    event.preventDefault()
    setOver(status)
  }

  const drop = (status: Status) => (event: DragEvent) => {
    event.preventDefault()
    const id = Number(event.dataTransfer.getData('text/plain'))
    const task = lookups.tasks.get(id)

    if (task !== undefined && task.status !== status) changeStatus.mutate({ id, status })

    endDrag()
  }

  return (
    <div className={classes.root}>
      {columns.map(({ status, tasks }) => (
        <section
          key={status}
          aria-label={t(`tasks.status.${status}`)}
          className={clsx(classes.column, over === status && classes.over)}
          onDragOver={dragOver(status)}
          onDragLeave={() => setOver(undefined)}
          onDrop={drop(status)}
        >
          <div className={classes.heading}>
            <h2 className={classes.name}>{t(`tasks.status.${status}`)}</h2>
            <span className={classes.count}>{tasks.length}</span>
            {status === 'done' ? (
              <DoneWindowSelect
                place="column"
                classNames={{ label: classes.hiddenLabel, input: classes.window }}
              />
            ) : null}
          </div>
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              lookups={lookups}
              today={today}
              dragging={dragged === task.id}
              onDragStart={startDrag(task.id)}
              onDragEnd={endDrag}
            />
          ))}
          {tasks.length === 0 ? <p className={classes.empty}>{emptyTextOf(status)}</p> : null}
        </section>
      ))}
    </div>
  )
}
