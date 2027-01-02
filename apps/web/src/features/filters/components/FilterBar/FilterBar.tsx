import clsx from 'clsx'
import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import { Checkbox, Collapse, Icon, LinkButton } from '@planista/ui-kit'
import { FilterChips } from '@/features/filters/components/FilterChips'
import { FilterSelects } from '@/features/filters/components/FilterSelects'
import { SortControl } from '@/features/filters/components/SortControl'
import { useFilters } from '@/features/filters/contexts/filters-context'
import { NewTaskButton } from '@/features/tasks/components/NewTaskButton'
import classes from './FilterBar.module.css'

/** Above a task view on a wide screen: a toggle for the panel of filters and sorting, the filters
 * in effect, and a new task's button. */
export const FilterBar = () => {
  const { t } = useTranslation()
  const panelId = useId()
  const { activeCount, clear, showSubtasks, setShowSubtasks, panelOpened, togglePanel } =
    useFilters()

  return (
    <div className={classes.root}>
      <div className={classes.bar}>
        <button
          type="button"
          aria-expanded={panelOpened}
          aria-controls={panelId}
          className={clsx(classes.toggle, panelOpened && classes.opened)}
          onClick={togglePanel}
        >
          <Icon name="filter" />
          {t('filters.title')}
          <Icon name="chevronDown" className={classes.chevron} />
        </button>
        <FilterChips />
        <span className={classes.end}>
          <NewTaskButton />
        </span>
      </div>
      <Collapse expanded={panelOpened} id={panelId}>
        <div data-surface className={classes.panel}>
          <FilterSelects classNames={{ root: classes.field, label: classes.label }} />
          <SortControl />
          <Checkbox
            label={t('filters.showSubtasks')}
            checked={showSubtasks}
            onChange={setShowSubtasks}
          />
          {activeCount > 0 ? <LinkButton onClick={clear}>{t('filters.clear')}</LinkButton> : null}
        </div>
      </Collapse>
    </div>
  )
}
