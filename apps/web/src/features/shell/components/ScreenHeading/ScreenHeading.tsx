import { useCanGoBack, useNavigate, useRouter } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { Heading, IconButton } from '@planista/ui-kit'
import classes from './ScreenHeading.module.css'

type Props = {
  title: string
}

/** The heading of a screen reached from the account menu, with a way back to where it was opened. */
export const ScreenHeading = ({ title }: Props) => {
  const { t } = useTranslation()
  const router = useRouter()
  const navigate = useNavigate()
  const canGoBack = useCanGoBack()

  // Opened straight from its address, the screen has nothing behind it but the board.
  const back = () => (canGoBack ? router.history.back() : void navigate({ to: '/board' }))

  return (
    <div className={classes.root}>
      <IconButton label={t('shell.back')} icon="back" onClick={back} />
      <Heading order={1} size="md">
        {title}
      </Heading>
    </div>
  )
}
