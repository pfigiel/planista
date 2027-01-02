import { useSuspenseQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useDesktop } from '@planista/ui-kit'
import { sessionQuery } from '@/features/auth/api/session-query'
import { FilterBar } from '@/features/filters/components/FilterBar'
import { useFilters } from '@/features/filters/contexts/filters-context'
import { ListRows } from '@/features/list/components/ListRows'
import { ListTable } from '@/features/list/components/ListTable'
import { listRowsOf } from '@/features/list/utils/list-rows-of'
import type { BoardSort } from '@/features/people/api/use-change-own-view'
import { settingsQuery } from '@/features/settings/api/settings'
import { TaskViewActions } from '@/features/shell/components/TaskViewActions'
import { tasksQuery } from '@/features/tasks/api/tasks'
import { useTaskLookups } from '@/features/tasks/hooks/use-task-lookups'
import { dayOf } from '@/features/tasks/utils/day-of'
import classes from './ListScreen.module.css'

export const ListScreen = () => {
  const { t } = useTranslation()
  const desktop = useDesktop()
  const { data: tasks } = useSuspenseQuery(tasksQuery)
  const { data: settings } = useSuspenseQuery(settingsQuery)
  const { data: session } = useSuspenseQuery(sessionQuery)
  const { filters, showSubtasks } = useFilters()
  const lookups = useTaskLookups()
  const today = dayOf(new Date())

  const options = {
    filters,
    showSubtasks,
    doneWindow: settings.doneWindow,
    sort: (session?.user.boardSort ?? 'priority') as BoardSort,
    today,
  }
  const open = listRowsOf(tasks, lookups, false, options)
  const finished = listRowsOf(tasks, lookups, true, options)
  const doneEmptyText = settings.doneWindow === 'none' ? t('list.doneHidden') : t('list.empty')

  if (!desktop)
    return (
      <>
        <ListRows
          open={open}
          finished={finished}
          lookups={lookups}
          today={today}
          doneEmptyText={doneEmptyText}
        />
        <TaskViewActions />
      </>
    )

  return (
    <div className={classes.root}>
      <FilterBar />
      <ListTable
        open={open}
        finished={finished}
        lookups={lookups}
        today={today}
        doneEmptyText={doneEmptyText}
      />
    </div>
  )
}
