import { useQuery } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { ActionMenu, Avatar } from '@planista/ui-kit'
import { sessionQuery } from '@/features/auth/api/session-query'
import { useSignOut } from '@/features/auth/hooks/use-sign-out'
import classes from './AccountMenu.module.css'

export const AccountMenu = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const signOut = useSignOut()
  const { data: session } = useQuery(sessionQuery)

  if (!session) return null

  return (
    <ActionMenu
      label={t('shell.account.menu')}
      title={t('shell.account.title')}
      closeLabel={t('shell.close')}
      trigger={
        <Avatar
          name={session.user.name}
          colour={session.user.avatarColour}
          className={classes.avatar}
        />
      }
    >
      <ActionMenu.Item icon="user" onClick={() => void navigate({ to: '/account' })}>
        {t('shell.account.details')}
      </ActionMenu.Item>
      <ActionMenu.Item icon="tag" onClick={() => void navigate({ to: '/projects-and-labels' })}>
        {t('shell.account.groups')}
      </ActionMenu.Item>
      <ActionMenu.Item icon="signOut" onClick={() => signOut.mutate()}>
        {t('auth.signOut')}
      </ActionMenu.Item>
    </ActionMenu>
  )
}
