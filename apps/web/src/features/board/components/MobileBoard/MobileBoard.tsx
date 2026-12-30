import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Icon, Sheet, useDisclosure } from '@planista/ui-kit'
import { TaskCard } from '@/features/board/components/TaskCard'
import type { BoardColumn } from '@/features/board/utils/board-columns-of'
import type { Task } from '@/features/tasks/api/tasks'
import { useChangeStatus } from '@/features/tasks/api/use-change-status'
import type { Status } from '@/features/tasks/constants/task-fields'
import type { TaskLookups } from '@/features/tasks/hooks/use-task-lookups'
import classes from './MobileBoard.module.css'

type Props = {
  columns: BoardColumn[]
  lookups: TaskLookups
  today: string
  emptyTextOf: (status: Status) => string
}

// The column the board opens on: what is next to do.
const firstColumn: Status = 'todo'

/** One column at a time, swiped sideways; a card changes status through a panel of columns. */
export const MobileBoard = ({ columns, lookups, today, emptyTextOf }: Props) => {
  const { t } = useTranslation()
  const changeStatus = useChangeStatus()
  const sections = useRef(new Map<Status, HTMLElement>())
  const [jumpOpened, jump] = useDisclosure(false)
  const [current, setCurrent] = useState<Status>(firstColumn)
  const [moveOpened, move] = useDisclosure(false)
  // Kept after the panel closes, so its text stays while it slides away.
  const [moving, setMoving] = useState<Task>()

  useEffect(() => {
    sections.current.get(firstColumn)?.scrollIntoView({ inline: 'center', block: 'nearest' })
  }, [])

  const placeSection = (status: Status) => (section: HTMLElement | null) => {
    if (section !== null) sections.current.set(status, section)
  }

  const openJump = (status: Status) => {
    setCurrent(status)
    jump.open()
  }

  const jumpTo = (status: Status) => {
    jump.close()
    sections.current
      .get(status)
      ?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
  }

  const openMove = (task: Task) => {
    setMoving(task)
    move.open()
  }

  const moveTo = (status: Status) => {
    move.close()

    if (moving !== undefined) changeStatus.mutate({ id: moving.id, status })
  }

  return (
    <>
      <div aria-label={t('board.columns')} className={classes.root}>
        {columns.map(({ status, tasks }) => (
          <section
            key={status}
            ref={placeSection(status)}
            aria-label={t(`tasks.status.${status}`)}
            className={classes.column}
          >
            <h2 className={classes.heading}>
              <button type="button" className={classes.name} onClick={() => openJump(status)}>
                {t(`tasks.status.${status}`)}
                <Icon name="chevronDown" />
                <span className={classes.count}>{tasks.length}</span>
              </button>
            </h2>
            <div className={classes.cards}>
              {tasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  lookups={lookups}
                  today={today}
                  onMove={() => openMove(task)}
                />
              ))}
              {tasks.length === 0 ? <p className={classes.empty}>{emptyTextOf(status)}</p> : null}
            </div>
          </section>
        ))}
      </div>
      <Sheet
        opened={jumpOpened}
        title={t('board.jump')}
        closeLabel={t('shell.close')}
        onClose={jump.close}
      >
        {columns.map(({ status, tasks }) => (
          <Sheet.Option
            key={status}
            current={status === current}
            detail={tasks.length}
            onClick={() => jumpTo(status)}
          >
            {t(`tasks.status.${status}`)}
          </Sheet.Option>
        ))}
      </Sheet>
      <Sheet
        opened={moveOpened}
        title={t('board.move', { title: moving?.title ?? '' })}
        closeLabel={t('shell.close')}
        onClose={move.close}
      >
        {columns.map(({ status }) => (
          <Sheet.Option
            key={status}
            current={status === moving?.status}
            disabled={status === moving?.status}
            detail={status === moving?.status ? t('board.currentStatus') : undefined}
            onClick={() => moveTo(status)}
          >
            {t(`tasks.status.${status}`)}
          </Sheet.Option>
        ))}
      </Sheet>
    </>
  )
}
