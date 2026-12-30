import { useTranslation } from 'react-i18next'
import { DoneWindowSelect } from '@/features/filters/components/DoneWindowSelect'
import classes from './DoneHeading.module.css'

type Props = {
  count: number
}

/** The band opening the list's finished tasks, with how long they stay in view. */
export const DoneHeading = ({ count }: Props) => {
  const { t } = useTranslation()

  return (
    <div className={classes.root}>
      <h2 className={classes.name}>{t('tasks.status.done')}</h2>
      <span className={classes.count}>{count}</span>
      <DoneWindowSelect place="list" />
    </div>
  )
}
