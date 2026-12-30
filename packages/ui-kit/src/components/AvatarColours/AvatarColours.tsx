import { UnstyledButton } from '@mantine/core'
import clsx from 'clsx'
import avatarClasses from '../Avatar/Avatar.module.css'
import { Icon } from '../Icon'
import classes from './AvatarColours.module.css'

export type Props = {
  label: string
  /** Each colour's name, in the avatar colours' order. */
  names: string[]
  value: number
  onChange: (colour: number) => void
}

/** The ten avatar colours as round swatches, the chosen one checked. */
export const AvatarColours = ({ label, names, value, onChange }: Props) => (
  <div role="group" aria-label={label} className={classes.root}>
    {names.map((name, colour) => (
      <UnstyledButton
        key={name}
        aria-pressed={colour === value}
        aria-label={name}
        title={name}
        className={clsx(classes.swatch, avatarClasses[`colour${colour}`])}
        onClick={() => onChange(colour)}
      >
        {colour === value ? <Icon name="check" /> : null}
      </UnstyledButton>
    ))}
  </div>
)
