import { useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useDisclosure } from '@planista/ui-kit'
import { FiltersSheet } from '@/features/filters/components/FiltersSheet'
import { useFilters } from '@/features/filters/contexts/filters-context'
import { ActionBar } from '@/features/shell/components/ActionBar'
import { newTask } from '@/features/tasks/constants/new-task'

/** A new task and the filters, in a task view's bar on a phone. */
export const TaskViewActions = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { activeCount } = useFilters()
  const [filtersOpened, filtersSheet] = useDisclosure(false)

  // As `TaskLink` opens one, so that back closes it.
  const openNewTask = () =>
    void navigate({
      to: '.',
      search: (previous) => ({ ...previous, task: newTask }),
      state: (previous) => ({ ...previous, taskDepth: (previous.taskDepth ?? 0) + 1 }),
    })

  return (
    <>
      <ActionBar>
        <ActionBar.Item icon="plus" label={t('shell.add')} main onClick={openNewTask} />
        <ActionBar.Item
          icon="filter"
          label={
            activeCount > 0 ? t('filters.openCount', { count: activeCount }) : t('filters.open')
          }
          onClick={filtersSheet.open}
        />
      </ActionBar>
      <FiltersSheet opened={filtersOpened} onClose={filtersSheet.close} />
    </>
  )
}
