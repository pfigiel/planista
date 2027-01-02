import { Burger, AppShell as MantineAppShell } from '@mantine/core'
import type { ReactNode } from 'react'
import { useDesktop } from '../../hooks/use-desktop'
import classes from './AppShell.module.css'

export type Props = {
  header: ReactNode
  /** The navigation down the side, opened and closed by the header's button. */
  navbar: ReactNode
  /** Kept apart, so a phone's navigation can start closed while a wide screen's stays as left. */
  navbarOpened: { mobile: boolean; desktop: boolean }
  /** Read out for the button opening and closing the navigation. */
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
}: Props) => {
  const desktop = useDesktop()
  const opened = desktop ? navbarOpened.desktop : navbarOpened.mobile

  return (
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
        collapsed: { mobile: !navbarOpened.mobile, desktop: !navbarOpened.desktop },
      }}
      footer={{
        height: { base: footer === undefined ? 0 : 'var(--pl-shell-footer-height)', sm: 0 },
      }}
      className={classes.root}
    >
      <MantineAppShell.Header className={classes.header}>
        <Burger
          opened={opened}
          aria-label={navbarLabel}
          aria-expanded={opened}
          className={classes.burger}
          onClick={onNavbarToggle}
        />
        {header}
      </MantineAppShell.Header>
      <MantineAppShell.Navbar
        data-surface
        data-closed={opened ? undefined : true}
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
}
