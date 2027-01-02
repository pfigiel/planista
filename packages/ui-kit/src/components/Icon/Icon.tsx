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
  checklist: <path d="M2 4l1.5 1.5L6 3M2 10.5 3.5 12 6 9.5M8.5 4.5H14M8.5 11H14" />,
  filter: <path d="M2 4h12M4.5 8h7M6.5 12h3" />,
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
  chevronDown: <path d="M3.5 6l4.5 4.5L12.5 6" />,
  subtask: <path d="M3 2v7a2 2 0 0 0 2 2h7M9.5 8.5 12 11l-2.5 2.5" />,
  // Filled rather than outlined, so it can carry a project's colour.
  folder: (
    <path
      fill="currentColor"
      stroke="none"
      d="M1.5 3.5a1 1 0 0 1 1-1h3.6l1.6 1.8h5.8a1 1 0 0 1 1 1v7.2a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1z"
    />
  ),
  calendar: (
    <>
      <rect x="2" y="3" width="12" height="11" rx="1.5" />
      <path d="M2 6.5h12M5 1.5v3M11 1.5v3" />
    </>
  ),
  check: <path d="M3 8.5l3.5 3.5L13 4.5" />,
  repeat: (
    <path d="M2.5 7V6a2 2 0 0 1 2-2h8M10.5 2l2 2-2 2M13.5 9v1a2 2 0 0 1-2 2h-8M5.5 14l-2-2 2-2" />
  ),
  comment: <path d="M2 3h12v8H7.5L4.5 13.5V11H2z" />,
  pencil: <path d="M10.5 2.5l3 3-8 8H2.5v-3zM8.5 4.5l3 3" />,
  plus: <path d="M8 2.5v11M2.5 8h11" />,
  trash: <path d="M2.5 4h11M6 4V2.5h4V4M4 4l.7 9.5h6.6L12 4M6.8 6.5v4.5M9.2 6.5v4.5" />,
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
