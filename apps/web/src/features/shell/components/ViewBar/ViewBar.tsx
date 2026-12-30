import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { Icon } from '@planista/ui-kit'
import { views } from '@/features/shell/constants/views'
import classes from './ViewBar.module.css'

export const ViewBar = () => {
  const { t } = useTranslation()

  return (
    <nav aria-label={t('shell.views.label')} className={classes.root}>
      {views.map((view) => (
        <Link key={view.to} to={view.to} activeOptions={{ exact: true }} className={classes.item}>
          <span className={classes.pill}>
            <Icon name={view.icon} className={classes.icon} />
          </span>
          {t(view.label)}
        </Link>
      ))}
    </nav>
  )
}
