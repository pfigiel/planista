import { useSuspenseQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Heading } from '@planista/ui-kit'
import { labelsQuery, projectsQuery } from '@/features/groups/api/groups'
import type { GroupKind } from '@/features/groups/api/use-group-actions'
import { GroupRow } from '@/features/groups/components/GroupRow'
import classes from './GroupSection.module.css'

type Props = {
  kind: GroupKind
}

/** Every project or every label, by name. */
export const GroupSection = ({ kind }: Props) => {
  const { t } = useTranslation()
  const { data: groups } = useSuspenseQuery(kind === 'projects' ? projectsQuery : labelsQuery)
  const title = t(`groups.${kind}.title`)

  return (
    <section data-surface aria-label={title} className={classes.root}>
      <div data-surface className={classes.band}>
        <Heading order={2} size="sm">
          {title}
        </Heading>
      </div>
      {groups.length === 0 ? (
        <p className={classes.empty}>{t(`groups.${kind}.empty`)}</p>
      ) : (
        <ul className={classes.list}>
          {groups.map((group) => (
            <GroupRow key={group.id} kind={kind} group={group} />
          ))}
        </ul>
      )}
    </section>
  )
}
