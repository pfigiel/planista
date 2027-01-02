import { useSuspenseQuery } from '@tanstack/react-query'
import { useSearch } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { AppShell, useDesktop, useDisclosure } from '@planista/ui-kit'
import { sessionQuery } from '@/features/auth/api/session-query'
import { FiltersProvider } from '@/features/filters/contexts/filters-context'
import { useChangeOwnView } from '@/features/people/api/use-change-own-view'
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
  const changeView = useChangeOwnView()
  const { data: session } = useSuspenseQuery(sessionQuery)
  // A wide screen's sidebar stays as the person left it, on any device; a phone's starts closed.
  const sidebarCollapsed = session?.user.sidebarCollapsed ?? false
  const [mobileOpened, mobileNavbar] = useDisclosure(false)

  const toggleNavbar = () =>
    desktop ? changeView({ sidebarCollapsed: !sidebarCollapsed }) : mobileNavbar.toggle()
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
      navbar={<Sidebar onNavigate={mobileNavbar.close} />}
      navbarOpened={{ mobile: mobileOpened, desktop: !sidebarCollapsed }}
      navbarLabel={t('shell.navigation')}
      footer={taskPage || !actionBar.shown ? undefined : <ActionBar.Frame />}
      onNavbarToggle={toggleNavbar}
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
