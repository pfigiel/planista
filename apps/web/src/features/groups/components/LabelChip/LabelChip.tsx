import clsx from 'clsx'
import type { Group } from '@/features/groups/api/groups'
import classes from './LabelChip.module.css'

type Props = {
  label: Group
}

export const LabelChip = ({ label }: Props) => (
  <span className={clsx(classes.root, classes[`colour${label.colour}`])}>{label.name}</span>
)
