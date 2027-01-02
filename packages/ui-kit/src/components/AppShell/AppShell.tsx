import { Burger, AppShell as MantineAppShell } from '@mantine/core'
import type { ReactNode } from 'react'
import classes from './AppShell.module.css'

export type Props = {
  header: ReactNode
  /** The navigation down the side: always open on a wide screen, opened by the header's button on
   * a phone. */
  navbar: ReactNode
  navbarOpened: boolean
  /** Read out for the button opening the navigation on a phone. */
  navbarLabel: string
  /** Shown on a phone only; left out where a screen has no actions or a page takes the screen. */
  footer?: ReactNode
  children: ReactNode
  onNavbarToggle: () => void
}

export const AppShell = ({
  header,
  navbar,
  navbarOpened,
  navbarLabel,
  footer,
  children,
  onNavbarToggle,
}: Props) => (
  <MantineAppShell
    header={{
      height: {
        base: 'var(--pl-shell-header-height-mobile)',
        sm: 'var(--pl-shell-header-height-desktop)',
      },
    }}
    navbar={{
      width: 'var(--pl-shell-navbar-width)',
      breakpoint: 'sm',
      collapsed: { mobile: !navbarOpened },
    }}
    footer={{ height: { base: footer === undefined ? 0 : 'var(--pl-shell-footer-height)', sm: 0 } }}
    className={classes.root}
  >
    <MantineAppShell.Header className={classes.header}>
      <Burger
        opened={navbarOpened}
        aria-label={navbarLabel}
        aria-expanded={navbarOpened}
        className={classes.burger}
        onClick={onNavbarToggle}
      />
      {header}
    </MantineAppShell.Header>
    <MantineAppShell.Navbar
      data-surface
      data-closed={navbarOpened ? undefined : true}
      className={classes.navbar}
    >
      {navbar}
    </MantineAppShell.Navbar>
    <MantineAppShell.Main>{children}</MantineAppShell.Main>
    {footer === undefined ? null : (
      <MantineAppShell.Footer data-surface className={classes.footer}>
        {footer}
      </MantineAppShell.Footer>
    )}
  </MantineAppShell>
)
