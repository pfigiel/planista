import { useSuspenseQuery } from '@tanstack/react-query'
import { sessionQuery } from '@/features/auth/api/session-query'
import type { SortKey } from '@/features/filters/constants/sort-keys'

/** What the person orders tasks by, first key first. */
export const useSortKeys = () => {
  const { data: session } = useSuspenseQuery(sessionQuery)

  return (session?.user.sortKeys ?? []) as SortKey[]
}
