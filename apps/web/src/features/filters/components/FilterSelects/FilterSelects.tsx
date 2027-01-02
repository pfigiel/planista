import { useSuspenseQuery } from '@tanstack/react-query'
import clsx from 'clsx'
import { useTranslation } from 'react-i18next'
import { Select } from '@planista/ui-kit'
import { unassigned } from '@/features/filters/constants/unassigned'
import { useFilters } from '@/features/filters/contexts/filters-context'
import { labelsQuery, projectsQuery } from '@/features/groups/api/groups'
import { peopleQuery } from '@/features/people/api/people'
import classes from './FilterSelects.module.css'

type Props = {
  /** Slots for where the selects sit: each select's root, label and field. */
  classNames?: { root?: string; label?: string; input?: string }
}

// "" stands for no filter: every select's first option.
const idOf = (value: string) => (value === '' ? null : Number(value))

export const FilterSelects = ({ classNames }: Props) => {
  const { t } = useTranslation()
  const { filters, setFilters } = useFilters()
  const { data: projects } = useSuspenseQuery(projectsQuery)
  const { data: labels } = useSuspenseQuery(labelsQuery)
  const { data: people } = useSuspenseQuery(peopleQuery)
  // A set filter is tinted, so a narrowed view never passes for the whole board.
  const classNamesOf = (set: boolean) => ({
    label: classNames?.label,
    input: clsx(classes.input, set && classes.set, classNames?.input),
  })

  return (
    <>
      <Select
        label={t('filters.project')}
        options={[
          { value: '', label: t('filters.allProjects') },
          ...projects.map(({ id, name }) => ({ value: String(id), label: name })),
        ]}
        value={String(filters.projectId ?? '')}
        className={classNames?.root}
        classNames={classNamesOf(filters.projectId !== null)}
        onChange={(value) => setFilters({ projectId: idOf(value) })}
      />
      <Select
        label={t('filters.label')}
        options={[
          { value: '', label: t('filters.allLabels') },
          ...labels.map(({ id, name }) => ({ value: String(id), label: name })),
        ]}
        value={String(filters.labelId ?? '')}
        className={classNames?.root}
        classNames={classNamesOf(filters.labelId !== null)}
        onChange={(value) => setFilters({ labelId: idOf(value) })}
      />
      <Select
        label={t('filters.person')}
        options={[
          { value: '', label: t('filters.allPeople') },
          ...people.map(({ id, name }) => ({ value: id, label: name })),
          { value: unassigned, label: t('filters.unassigned') },
        ]}
        value={filters.assignee ?? ''}
        className={classNames?.root}
        classNames={classNamesOf(filters.assignee !== null)}
        onChange={(value) => setFilters({ assignee: value === '' ? null : value })}
      />
    </>
  )
}
