import { useSuspenseQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Checkbox, useDesktop } from '@planista/ui-kit'
import { sessionQuery } from '@/features/auth/api/session-query'
import { DesktopBoard } from '@/features/board/components/DesktopBoard'
import { MobileBoard } from '@/features/board/components/MobileBoard'
import { boardColumnsOf, type BoardSort } from '@/features/board/utils/board-columns-of'
import { settingsQuery } from '@/features/settings/api/settings'
import { tasksQuery } from '@/features/tasks/api/tasks'
import type { Status } from '@/features/tasks/constants/task-fields'
import { useTaskLookups } from '@/features/tasks/hooks/use-task-lookups'
import { dayOf } from '@/features/tasks/utils/day-of'
import classes from './BoardScreen.module.css'

export const BoardScreen = () => {
  const { t } = useTranslation()
  const desktop = useDesktop()
  const { data: tasks } = useSuspenseQuery(tasksQuery)
  const { data: settings } = useSuspenseQuery(settingsQuery)
  const { data: session } = useSuspenseQuery(sessionQuery)
  const lookups = useTaskLookups()
  const [showSubtasks, setShowSubtasks] = useState(false)
  const today = dayOf(new Date())

  const columns = boardColumnsOf(tasks, {
    showSubtasks,
    doneWindow: settings.doneWindow,
    sort: (session?.user.boardSort ?? 'priority') as BoardSort,
    today,
  })

  const emptyTextOf = (status: Status) =>
    status === 'done' && settings.doneWindow === 'none' ? t('board.doneHidden') : t('board.empty')

  if (!desktop)
    return (
      <MobileBoard columns={columns} lookups={lookups} today={today} emptyTextOf={emptyTextOf} />
    )

  return (
    <div className={classes.root}>
      <div className={classes.toolbar}>
        <Checkbox
          label={t('board.showSubtasks')}
          checked={showSubtasks}
          onChange={setShowSubtasks}
        />
      </div>
      <DesktopBoard columns={columns} lookups={lookups} today={today} emptyTextOf={emptyTextOf} />
    </div>
  )
}
