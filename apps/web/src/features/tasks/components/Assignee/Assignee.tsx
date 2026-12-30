import { useTranslation } from 'react-i18next'
import { Avatar, Icon } from '@planista/ui-kit'
import type { Person } from '@/features/people/api/people'
import classes from './Assignee.module.css'

type Props = {
  person: Person | undefined
}

export const Assignee = ({ person }: Props) => {
  const { t } = useTranslation()
  const label = person ? t('tasks.assigned', { name: person.name }) : t('tasks.unassigned')

  return (
    <span role="img" aria-label={label} title={label} className={classes.root}>
      {person ? (
        <Avatar name={person.name} colour={person.avatarColour} className={classes.avatar} />
      ) : (
        <span className={classes.nobody}>
          <Icon name="user" />
        </span>
      )}
    </span>
  )
}
