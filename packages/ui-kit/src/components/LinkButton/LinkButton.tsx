import { UnstyledButton } from '@mantine/core'
import type { ReactNode } from 'react'
import classes from './LinkButton.module.css'

export type Props = {
  children: ReactNode
  onClick: () => void
}

/** A minor action written as a link, such as clearing the filters. */
export const LinkButton = ({ children, onClick }: Props) => (
  <UnstyledButton className={classes.root} onClick={onClick}>
    {children}
  </UnstyledButton>
)
