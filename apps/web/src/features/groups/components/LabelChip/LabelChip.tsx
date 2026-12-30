import clsx from 'clsx'
import type { ReactNode } from 'react'
import type { Group } from '@/features/groups/api/groups'
import classes from './LabelChip.module.css'

type Props = {
  label: Group
  className?: string
  /** A control inside the chip, after the name, such as the button removing the label. */
  action?: ReactNode
}

export const LabelChip = ({ label, className, action }: Props) => (
  <span className={clsx(classes.root, classes[`colour${label.colour}`], className)}>
    {label.name}
    {action}
  </span>
)
