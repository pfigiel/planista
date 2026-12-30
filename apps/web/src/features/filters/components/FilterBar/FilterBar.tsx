import { useTranslation } from 'react-i18next'
import { Checkbox, LinkButton } from '@planista/ui-kit'
import { FilterSelects } from '@/features/filters/components/FilterSelects'
import { SortControl } from '@/features/filters/components/SortControl'
import { useFilters } from '@/features/filters/contexts/filters-context'
import classes from './FilterBar.module.css'

/** The filters and the sort above a view on a wide screen. */
export const FilterBar = () => {
  const { t } = useTranslation()
  const { activeCount, clear, showSubtasks, setShowSubtasks } = useFilters()

  return (
    <div className={classes.root}>
      <FilterSelects classNames={{ label: classes.hiddenLabel }} />
      {activeCount > 0 ? <LinkButton onClick={clear}>{t('filters.clear')}</LinkButton> : null}
      <Checkbox
        label={t('filters.showSubtasks')}
        checked={showSubtasks}
        onChange={setShowSubtasks}
      />
      <div className={classes.end}>
        <SortControl />
      </div>
    </div>
  )
}
