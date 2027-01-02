import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { Icon } from '@planista/ui-kit'
import { views } from '@/features/shell/constants/views'
import classes from './Sidebar.module.css'

type Props = {
  /** Called on following a link, so a phone's open navigation gets out of the way. */
  onNavigate: () => void
}

/** Every screen of the app, down the side. */
export const Sidebar = ({ onNavigate }: Props) => {
  const { t } = useTranslation()

  return (
    <nav aria-label={t('shell.views.label')} className={classes.root}>
      {views.map((view) => (
        <Link key={view.to} to={view.to} className={classes.link} onClick={onNavigate}>
          <Icon name={view.icon} className={classes.icon} />
          {t(view.label)}
        </Link>
      ))}
      <hr className={classes.divider} />
      <Link to="/projects-and-labels" className={classes.link} onClick={onNavigate}>
        <Icon name="tag" className={classes.icon} />
        {t('shell.groups')}
      </Link>
    </nav>
  )
}
