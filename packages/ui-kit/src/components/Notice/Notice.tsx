import { Alert } from '@mantine/core'
import clsx from 'clsx'
import type { ReactNode } from 'react'
import classes from './Notice.module.css'

type Tone = 'accent' | 'danger'

export type Props = {
  tone?: Tone
  children: ReactNode
}

const WarningIcon = () => (
  <svg
    aria-hidden="true"
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="8" cy="8" r="6" />
    <path d="M8 5v3.5M8 11v.1" />
  </svg>
)

// A danger notice interrupts a screen reader; an accent one waits for it to finish.
export const Notice = ({ tone = 'accent', children }: Props) => (
  <Alert
    role={tone === 'danger' ? 'alert' : 'status'}
    icon={tone === 'danger' ? <WarningIcon /> : undefined}
    classNames={{
      root: clsx(classes.root, classes[tone]),
      icon: classes.icon,
      message: classes.message,
    }}
  >
    {children}
  </Alert>
)
