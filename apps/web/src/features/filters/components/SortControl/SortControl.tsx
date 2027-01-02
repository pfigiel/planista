import { useTranslation } from 'react-i18next'
import { RankPicker } from '@planista/ui-kit'
import { sortKeys, type SortKey } from '@/features/filters/constants/sort-keys'
import { useSortKeys } from '@/features/filters/hooks/use-sort-keys'
import { useChangeOwnView } from '@/features/people/api/use-change-own-view'
import classes from './SortControl.module.css'

/** The keys tasks are ordered by, each applied in the order it was picked. */
export const SortControl = () => {
  const { t } = useTranslation()
  const keys = useSortKeys()
  const changeView = useChangeOwnView()

  return (
    <div className={classes.root}>
      <span aria-hidden="true">{t('filters.sort.label')}</span>
      <RankPicker<SortKey>
        label={t('filters.sort.label')}
        options={sortKeys.map((key) => ({ value: key, label: t(`filters.sort.${key}`) }))}
        value={keys}
        onChange={(picked) => changeView({ sortKeys: picked })}
      />
    </div>
  )
}
