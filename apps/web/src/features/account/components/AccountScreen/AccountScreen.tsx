import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Avatar, AvatarColours, Heading } from '@planista/ui-kit'
import { sessionQuery } from '@/features/auth/api/session-query'
import { useChangeAvatarColour } from '@/features/people/api/use-change-avatar-colour'
import { ScreenHeading } from '@/features/shell/components/ScreenHeading'
import classes from './AccountScreen.module.css'

/** The signed-in person's name and email, which only the developer changes, and their colour. */
export const AccountScreen = () => {
  const { t } = useTranslation()
  const { data: session } = useQuery(sessionQuery)
  const changeColour = useChangeAvatarColour()

  if (!session) return null

  const { user } = session

  return (
    <div className={classes.root}>
      <ScreenHeading title={t('account.title')} />
      <section data-surface aria-label={t('account.title')} className={classes.card}>
        <div className={classes.person}>
          <Avatar name={user.name} colour={user.avatarColour} className={classes.avatar} />
          <div className={classes.who}>
            <div className={classes.name}>{user.name}</div>
            <div className={classes.email}>{user.email}</div>
          </div>
        </div>
        <div className={classes.colours}>
          <Heading order={2} size="sm">
            {t('account.colour')}
          </Heading>
          <AvatarColours
            label={t('account.colour')}
            names={t('account.colours', { returnObjects: true })}
            value={user.avatarColour}
            onChange={(colour) => changeColour.mutate(colour)}
          />
        </div>
      </section>
    </div>
  )
}
