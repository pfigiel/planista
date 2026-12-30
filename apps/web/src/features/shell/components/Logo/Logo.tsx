import clsx from 'clsx'
import { useTranslation } from 'react-i18next'
import classes from './Logo.module.css'

type Props = {
  className?: string
}

export const Logo = ({ className }: Props) => {
  const { t } = useTranslation()

  return (
    <div className={clsx(classes.root, className)}>
      <svg aria-hidden="true" width="30" height="24" viewBox="0 0 30 24" className={classes.mark}>
        <rect x="0" y="0" width="18" height="6.5" rx="1.5" className={classes.accent} />
        <rect x="20" y="0" width="10" height="6.5" rx="1.5" className={classes.pink} />
        <rect x="0" y="8.5" width="8" height="6.5" rx="1.5" className={classes.light} />
        <rect x="10" y="8.5" width="20" height="6.5" rx="1.5" className={classes.ink} />
        <rect x="0" y="17" width="18" height="6.5" rx="1.5" className={classes.ink} />
      </svg>
      {t('shell.name')}
    </div>
  )
}
