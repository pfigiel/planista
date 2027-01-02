import { useSearch } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { AppShell, useDesktop, useDisclosure } from '@planista/ui-kit'
import { FiltersProvider } from '@/features/filters/contexts/filters-context'
import { AccountMenu } from '@/features/shell/components/AccountMenu'
import { ActionBar } from '@/features/shell/components/ActionBar'
import { Logo } from '@/features/shell/components/Logo'
import { Sidebar } from '@/features/shell/components/Sidebar'
import { ActionBarProvider, useActionBar } from '@/features/shell/contexts/action-bar-context'
import { TaskDetails } from '@/features/task-details/components/TaskDetails'
import classes from './Shell.module.css'

type Props = {
  children: ReactNode
}

const ShellLayout = ({ children }: Props) => {
  const { t } = useTranslation()
  const desktop = useDesktop()
  const actionBar = useActionBar()
  const [navbarOpened, navbar] = useDisclosure(false)
  const taskOpen = useSearch({
    from: '/_signed-in',
    select: (search) => search.task !== undefined,
  })
  // On a phone an open task is the page, and the screen beneath keeps its place, hidden.
  const taskPage = taskOpen && !desktop

  return (
    <AppShell
      header={
        <>
          <Logo className={classes.logo} />
          <AccountMenu />
        </>
      }
      navbar={<Sidebar onNavigate={navbar.close} />}
      navbarOpened={navbarOpened}
      navbarLabel={t('shell.navigation')}
      footer={taskPage || !actionBar.shown ? undefined : <ActionBar.Frame />}
      onNavbarToggle={navbar.toggle}
    >
      <div hidden={taskPage} className={classes.screen}>
        {children}
      </div>
      {taskOpen ? <TaskDetails /> : null}
    </AppShell>
  )
}

export const Shell = ({ children }: Props) => (
  <FiltersProvider>
    <ActionBarProvider>
      <ShellLayout>{children}</ShellLayout>
    </ActionBarProvider>
  </FiltersProvider>
)
