import { useSuspenseQuery } from '@tanstack/react-query'
import { createContext, use, type ReactNode } from 'react'
import { useDisclosure } from '@planista/ui-kit'
import { sessionQuery } from '@/features/auth/api/session-query'
import { useChangeOwnView } from '@/features/people/api/use-change-own-view'

export type Filters = {
  projectId: number | null
  labelId: number | null
  /** A person's id, or `unassigned`. */
  assignee: string | null
}

type FiltersState = {
  filters: Filters
  activeCount: number
  showSubtasks: boolean
  setFilters: (change: Partial<Filters>) => void
  clear: () => void
  setShowSubtasks: (show: boolean) => void
  /** Whether the wide screen's panel of filters is open; kept while moving between the views. */
  panelOpened: boolean
  togglePanel: () => void
}

const FiltersContext = createContext<FiltersState | null>(null)

type Props = {
  children: ReactNode
}

/** What the board and the list show, saved for the person so it survives a reload. */
export const FiltersProvider = ({ children }: Props) => {
  const { data: session } = useSuspenseQuery(sessionQuery)
  const changeView = useChangeOwnView()
  const [panelOpened, panel] = useDisclosure(false)
  const user = session?.user
  const filters: Filters = {
    projectId: user?.filterProjectId ?? null,
    labelId: user?.filterLabelId ?? null,
    assignee: user?.filterAssignee ?? null,
  }

  const setFilters = (change: Partial<Filters>) =>
    changeView({
      ...('projectId' in change && { filterProjectId: change.projectId }),
      ...('labelId' in change && { filterLabelId: change.labelId }),
      ...('assignee' in change && { filterAssignee: change.assignee }),
    })

  const value: FiltersState = {
    filters,
    activeCount: Object.values(filters).filter((filter) => filter !== null).length,
    showSubtasks: user?.showSubtasks ?? false,
    setFilters,
    clear: () => setFilters({ projectId: null, labelId: null, assignee: null }),
    setShowSubtasks: (showSubtasks) => changeView({ showSubtasks }),
    panelOpened,
    togglePanel: panel.toggle,
  }

  return <FiltersContext value={value}>{children}</FiltersContext>
}

export const useFilters = () => {
  const filters = use(FiltersContext)

  if (filters === null) throw new Error('useFilters needs a FiltersProvider above it')

  return filters
}
