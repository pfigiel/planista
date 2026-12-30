import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { IconButton, useDesktop } from '@planista/ui-kit'
import classes from './TaskLayout.module.css'

type Props = {
  /** Read out as the page's name on a phone; the window carries it on a wide screen. */
  label: string
  /** Above the title, such as the link back to a subtask's parent. */
  top?: ReactNode
  title: ReactNode
  main: ReactNode
  properties: ReactNode
  /** Under everything, such as a new task's create button. */
  footer?: ReactNode
  onClose: () => void
}

/** A task's details laid out for the screen: a column and a side panel, or one page on a phone. */
export const TaskLayout = ({ label, top, title, main, properties, footer, onClose }: Props) => {
  const { t } = useTranslation()
  const desktop = useDesktop()

  if (!desktop)
    return (
      <main aria-label={label} className={classes.page}>
        <div className={classes.top}>
          <IconButton label={t('taskDetails.back')} icon="back" onClick={onClose} />
          {top}
        </div>
        {title}
        <div data-surface className={classes.card}>
          {properties}
        </div>
        {main}
        {footer === undefined ? null : (
          <div data-surface className={classes.footer}>
            {footer}
          </div>
        )}
      </main>
    )

  return (
    <div className={classes.shell}>
      <div className={classes.window}>
        <div className={classes.main}>
          {top}
          {title}
          {main}
        </div>
        <aside data-surface aria-label={t('taskDetails.properties')} className={classes.aside}>
          {properties}
        </aside>
      </div>
      {footer === undefined ? null : <div className={classes.footer}>{footer}</div>}
    </div>
  )
}
