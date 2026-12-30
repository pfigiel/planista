import { createContext, use, useState, type ReactNode } from 'react'

export type Filters = {
  projectId: number | null
  labelId: number | null
  /** A person's id, or `unassigned`. */
  assignee: string | null
}

const noFilters: Filters = { projectId: null, labelId: null, assignee: null }

type FiltersState = {
  filters: Filters
  activeCount: number
  showSubtasks: boolean
  setFilters: (change: Partial<Filters>) => void
  clear: () => void
  setShowSubtasks: (show: boolean) => void
}

const FiltersContext = createContext<FiltersState | null>(null)

type Props = {
  children: ReactNode
}

/** What the board and the list show, kept as one switches between them and lost on reload. */
export const FiltersProvider = ({ children }: Props) => {
  const [filters, setAll] = useState(noFilters)
  const [showSubtasks, setShowSubtasks] = useState(false)

  const value: FiltersState = {
    filters,
    activeCount: Object.values(filters).filter((filter) => filter !== null).length,
    showSubtasks,
    setFilters: (change) => setAll((current) => ({ ...current, ...change })),
    clear: () => setAll(noFilters),
    setShowSubtasks,
  }

  return <FiltersContext value={value}>{children}</FiltersContext>
}

export const useFilters = () => {
  const filters = use(FiltersContext)

  if (filters === null) throw new Error('useFilters needs a FiltersProvider above it')

  return filters
}
