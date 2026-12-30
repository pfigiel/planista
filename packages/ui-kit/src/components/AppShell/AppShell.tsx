import { AppShell as MantineAppShell } from '@mantine/core'
import type { ReactNode } from 'react'
import classes from './AppShell.module.css'

export type Props = {
  header: ReactNode
  /** Shown on a phone only, where the header has no room for the views. */
  footer: ReactNode
  children: ReactNode
}

export const AppShell = ({ header, footer, children }: Props) => (
  <MantineAppShell
    header={{
      height: {
        base: 'var(--pl-shell-header-height-mobile)',
        sm: 'var(--pl-shell-header-height-desktop)',
      },
    }}
    footer={{ height: { base: 'var(--pl-shell-footer-height)', sm: 0 } }}
    className={classes.root}
  >
    <MantineAppShell.Header className={classes.header}>{header}</MantineAppShell.Header>
    <MantineAppShell.Main>{children}</MantineAppShell.Main>
    <MantineAppShell.Footer data-surface className={classes.footer}>
      {footer}
    </MantineAppShell.Footer>
  </MantineAppShell>
)
