import { Button as MantineButton } from '@mantine/core'
import type { ReactNode } from 'react'
import classes from './Button.module.css'

export type Props = {
  type?: 'button' | 'submit'
  children: ReactNode
  onClick?: () => void
}

export const Button = ({ type = 'button', children, onClick }: Props) => (
  <MantineButton type={type} classNames={{ root: classes.root }} onClick={onClick}>
    {children}
  </MantineButton>
)
