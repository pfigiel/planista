import { UnstyledButton } from '@mantine/core'
import { Icon, type IconName } from '../Icon'
import classes from './IconButton.module.css'

export type Props = {
  /** What the button does, read out and shown on hover in place of a visible label. */
  label: string
  icon: IconName
  onClick: () => void
}

export const IconButton = ({ label, icon, onClick }: Props) => (
  <UnstyledButton aria-label={label} title={label} className={classes.root} onClick={onClick}>
    <Icon name={icon} className={classes.icon} />
  </UnstyledButton>
)
