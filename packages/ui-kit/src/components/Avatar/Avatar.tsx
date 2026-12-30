import clsx from 'clsx'
import classes from './Avatar.module.css'

export type Props = {
  name: string
  /** Which of the ten avatar colours, counted from 0. */
  colour: number
  className?: string
}

// The name is read out by whatever holds the avatar, so the initial alone is decoration.
export const Avatar = ({ name, colour, className }: Props) => (
  <span aria-hidden="true" className={clsx(classes.root, classes[`colour${colour}`], className)}>
    {name.trim().charAt(0).toLocaleUpperCase('pl')}
  </span>
)
