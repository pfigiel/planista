import { useSuspenseQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { IconButton } from '@planista/ui-kit'
import { unassigned } from '@/features/filters/constants/unassigned'
import { useFilters, type Filters } from '@/features/filters/contexts/filters-context'
import { labelsQuery, projectsQuery } from '@/features/groups/api/groups'
import { peopleQuery } from '@/features/people/api/people'
import classes from './FilterChips.module.css'

/** Each filter in effect, cleared on its own, so a closed panel never hides a narrowed view. */
export const FilterChips = () => {
  const { t } = useTranslation()
  const { filters, setFilters } = useFilters()
  const { data: projects } = useSuspenseQuery(projectsQuery)
  const { data: labels } = useSuspenseQuery(labelsQuery)
  const { data: people } = useSuspenseQuery(peopleQuery)

  const chips: { key: keyof Filters; field: string; value: string | undefined }[] = [
    {
      key: 'projectId',
      field: t('filters.project'),
      value: projects.find(({ id }) => id === filters.projectId)?.name,
    },
    {
      key: 'labelId',
      field: t('filters.label'),
      value: labels.find(({ id }) => id === filters.labelId)?.name,
    },
    {
      key: 'assignee',
      field: t('filters.person'),
      value:
        filters.assignee === unassigned
          ? t('filters.unassigned')
          : people.find(({ id }) => id === filters.assignee)?.name,
    },
  ]

  return chips.map(({ key, field, value }) =>
    value === undefined ? null : (
      <span key={key} className={classes.root}>
        <span className={classes.text}>{t('filters.chip', { field, value })}</span>
        <IconButton
          label={t('filters.clearOne', { field })}
          icon="close"
          onClick={() => setFilters({ [key]: null })}
        />
      </span>
    ),
  )
}
