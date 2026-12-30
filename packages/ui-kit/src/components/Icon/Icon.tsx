import clsx from 'clsx'
import type { ReactNode } from 'react'
import classes from './Icon.module.css'

const glyphs = {
  board: (
    <>
      <rect x="2" y="2.5" width="3" height="11" />
      <rect x="6.5" y="2.5" width="3" height="7" />
      <rect x="11" y="2.5" width="3" height="9" />
    </>
  ),
  list: <path d="M2 4h12M2 8h12M2 12h12" />,
  user: (
    <>
      <circle cx="8" cy="5.5" r="2.7" />
      <path d="M3 14c.4-3 2.4-4.5 5-4.5s4.6 1.5 5 4.5" />
    </>
  ),
  tag: (
    <>
      <path d="M2.5 3.5a1 1 0 0 1 1-1h4.3l5.7 5.7a1 1 0 0 1 0 1.4l-3.9 3.9a1 1 0 0 1-1.4 0L2.5 7.8z" />
      <path d="M5.5 5.5v.1" />
    </>
  ),
  signOut: <path d="M6.5 2.5h-4v11h4M6 8h8M11 5l3 3-3 3" />,
  back: <path d="M13.5 8h-11M6.5 4l-4 4 4 4" />,
  close: <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />,
} satisfies Record<string, ReactNode>

export type IconName = keyof typeof glyphs

export type Props = {
  name: IconName
  className?: string
}

export const Icon = ({ name, className }: Props) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={clsx(classes.root, className)}
  >
    {glyphs[name]}
  </svg>
)
