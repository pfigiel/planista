import { Button as MantineButton } from '@mantine/core'
import type { ReactNode } from 'react'
import classes from './Button.module.css'

export type Props = {
  type?: 'button' | 'submit'
  className?: string
  children: ReactNode
  onClick?: () => void
}

export const Button = ({ type = 'button', className, children, onClick }: Props) => (
  <MantineButton
    type={type}
    className={className}
    classNames={{ root: classes.root, label: classes.label }}
    onClick={onClick}
  >
    {children}
  </MantineButton>
)
