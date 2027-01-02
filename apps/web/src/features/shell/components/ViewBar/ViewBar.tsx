import { Link, useMatchRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { Icon, useDisclosure } from '@planista/ui-kit'
import { FiltersSheet } from '@/features/filters/components/FiltersSheet'
import { useFilters } from '@/features/filters/contexts/filters-context'
import { views } from '@/features/shell/constants/views'
import { TaskLink } from '@/features/tasks/components/TaskLink'
import { newTask } from '@/features/tasks/constants/new-task'
import classes from './ViewBar.module.css'

export const ViewBar = () => {
  const { t } = useTranslation()
  const matchRoute = useMatchRoute()
  const { activeCount } = useFilters()
  const [filtersOpened, filtersSheet] = useDisclosure(false)
  // Adding a task and the filters belong to the tasks' views; other screens bring their own.
  const onView = views.some((view) => view.filtered && matchRoute({ to: view.to }) !== false)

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
      {onView ? (
        <>
          <TaskLink taskId={newTask} className={classes.item}>
            <span className={`${classes.pill} ${classes.add}`}>
              <Icon name="plus" className={classes.icon} />
            </span>
            {t('shell.add')}
          </TaskLink>
          <button type="button" className={classes.item} onClick={filtersSheet.open}>
            <span className={classes.pill}>
              <Icon name="filter" className={classes.icon} />
            </span>
            {activeCount > 0 ? t('filters.openCount', { count: activeCount }) : t('filters.open')}
          </button>
          <FiltersSheet opened={filtersOpened} onClose={filtersSheet.close} />
        </>
      ) : null}
    </nav>
  )
}
