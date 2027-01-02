import { Collapse as MantineCollapse } from '@mantine/core'
import { useReducedMotion } from '@mantine/hooks'
import type { ReactNode } from 'react'
import { tokens } from '../../theme/tokens'

export type Props = {
  expanded: boolean
  id?: string
  children: ReactNode
}

// Mantine measures the height in script, so it takes the motion token as a number of milliseconds.
const duration = Number.parseInt(tokens.motion.duration, 10)

/** Content that slides open below what toggles it, pushing the rest of the page down. */
export const Collapse = ({ expanded, id, children }: Props) => {
  const reduced = useReducedMotion()

  return (
    <MantineCollapse
      expanded={expanded}
      id={id}
      transitionDuration={reduced ? 0 : duration}
      transitionTimingFunction={tokens.motion.easing}
    >
      {children}
    </MantineCollapse>
  )
}
