import type { ReactNode } from 'react'
import { AppShell } from '@planista/ui-kit'
import { AccountMenu } from '@/features/shell/components/AccountMenu'
import { Logo } from '@/features/shell/components/Logo'
import { ViewBar } from '@/features/shell/components/ViewBar'
import { ViewTabs } from '@/features/shell/components/ViewTabs'
import classes from './Shell.module.css'

type Props = {
  children: ReactNode
}

export const Shell = ({ children }: Props) => (
  <AppShell
    header={
      <>
        <Logo className={classes.logo} />
        <ViewTabs />
        <AccountMenu />
      </>
    }
    footer={<ViewBar />}
  >
    {children}
  </AppShell>
)
