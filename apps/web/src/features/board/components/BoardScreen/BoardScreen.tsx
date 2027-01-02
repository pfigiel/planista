import { useSuspenseQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useDesktop } from '@planista/ui-kit'
import { sessionQuery } from '@/features/auth/api/session-query'
import { DesktopBoard } from '@/features/board/components/DesktopBoard'
import { MobileBoard } from '@/features/board/components/MobileBoard'
import { boardColumnsOf } from '@/features/board/utils/board-columns-of'
import { FilterBar } from '@/features/filters/components/FilterBar'
import { useFilters } from '@/features/filters/contexts/filters-context'
import { matchesFilters } from '@/features/filters/utils/matches-filters'
import type { BoardSort } from '@/features/people/api/use-change-own-view'
import { settingsQuery } from '@/features/settings/api/settings'
import { TaskViewActions } from '@/features/shell/components/TaskViewActions'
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
  const { filters, showSubtasks } = useFilters()
  const today = dayOf(new Date())

  const shown = tasks.filter((task) =>
    matchesFilters(
      task,
      task.parentId === null ? undefined : lookups.tasks.get(task.parentId),
      filters,
    ),
  )

  const columns = boardColumnsOf(shown, {
    showSubtasks,
    doneWindow: settings.doneWindow,
    sort: (session?.user.boardSort ?? 'priority') as BoardSort,
    today,
  })

  const emptyTextOf = (status: Status) =>
    status === 'done' && settings.doneWindow === 'none' ? t('board.doneHidden') : t('board.empty')

  if (!desktop)
    return (
      <>
        <MobileBoard columns={columns} lookups={lookups} today={today} emptyTextOf={emptyTextOf} />
        <TaskViewActions />
      </>
    )

  return (
    <div className={classes.root}>
      <FilterBar />
      <DesktopBoard columns={columns} lookups={lookups} today={today} emptyTextOf={emptyTextOf} />
    </div>
  )
}
