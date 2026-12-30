import { useSearch } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { AppShell, useDesktop } from '@planista/ui-kit'
import { FiltersProvider } from '@/features/filters/contexts/filters-context'
import { AccountMenu } from '@/features/shell/components/AccountMenu'
import { Logo } from '@/features/shell/components/Logo'
import { NewTaskButton } from '@/features/shell/components/NewTaskButton'
import { ViewBar } from '@/features/shell/components/ViewBar'
import { ViewTabs } from '@/features/shell/components/ViewTabs'
import { TaskDetails } from '@/features/task-details/components/TaskDetails'
import classes from './Shell.module.css'

type Props = {
  children: ReactNode
}

export const Shell = ({ children }: Props) => {
  const desktop = useDesktop()
  const taskOpen = useSearch({
    from: '/_signed-in',
    select: (search) => search.zadanie !== undefined,
  })
  // On a phone an open task is the page, and the screen beneath keeps its place, hidden.
  const taskPage = taskOpen && !desktop

  return (
    <FiltersProvider>
      <AppShell
        header={
          <>
            <Logo className={classes.logo} />
            <ViewTabs />
            <NewTaskButton />
            <AccountMenu />
          </>
        }
        footer={taskPage ? undefined : <ViewBar />}
      >
        <div hidden={taskPage} className={classes.screen}>
          {children}
        </div>
        {taskOpen ? <TaskDetails /> : null}
      </AppShell>
    </FiltersProvider>
  )
}
