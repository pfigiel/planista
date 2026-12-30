import { useSuspenseQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { SegmentedControl } from '@planista/ui-kit'
import { sessionQuery } from '@/features/auth/api/session-query'
import { useChangeBoardSort, type BoardSort } from '@/features/people/api/use-change-board-sort'
import classes from './SortControl.module.css'

export const SortControl = () => {
  const { t } = useTranslation()
  const { data: session } = useSuspenseQuery(sessionQuery)
  const changeSort = useChangeBoardSort()

  return (
    <div className={classes.root}>
      <span aria-hidden="true">{t('filters.sort.label')}</span>
      <SegmentedControl<BoardSort>
        label={t('filters.sort.label')}
        options={[
          { value: 'priority', label: t('filters.sort.priority') },
          { value: 'deadline', label: t('filters.sort.deadline') },
        ]}
        value={(session?.user.boardSort ?? 'priority') as BoardSort}
        onChange={(sort) => changeSort.mutate(sort)}
      />
    </div>
  )
}
