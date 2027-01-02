import clsx from 'clsx'
import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { Icon, type IconName } from '@planista/ui-kit'
import { useActionBar } from '@/features/shell/contexts/action-bar-context'
import classes from './ActionBar.module.css'

type Props = {
  children: ReactNode
}

/** A screen's actions, drawn in the bar along the bottom of a phone for as long as it shows them. */
const ActionBarRoot = ({ children }: Props) => {
  const { target, claim } = useActionBar()

  useEffect(() => claim(), [claim])

  return target === null ? null : createPortal(children, target)
}

/** The bar itself, which the shell places and screens fill. */
const Frame = () => {
  const { t } = useTranslation()
  const { setTarget } = useActionBar()

  return (
    <div ref={setTarget} role="toolbar" aria-label={t('shell.actions')} className={classes.root} />
  )
}

type ItemProps = {
  icon: IconName
  label: string
  /** The screen's main action, in the accent colour. */
  main?: boolean
  onClick: () => void
}

const Item = ({ icon, label, main = false, onClick }: ItemProps) => (
  <button type="button" className={classes.item} onClick={onClick}>
    <span className={clsx(classes.pill, main && classes.main)}>
      <Icon name={icon} className={classes.icon} />
    </span>
    {label}
  </button>
)

export const ActionBar = Object.assign(ActionBarRoot, { Frame, Item })
