import { useMutation, useQueryClient } from '@tanstack/react-query'
import { json, send } from '@/api/requests'
import { sessionQuery } from '@/features/auth/api/session-query'
import type { SortKey } from '@/features/filters/constants/sort-keys'

/** How the app looks for one person: the views' order, filters and subtasks, and the sidebar. */
export type OwnView = {
  sortKeys: SortKey[]
  filterProjectId: number | null
  filterLabelId: number | null
  /** A person's id, or `unassigned`. */
  filterAssignee: string | null
  showSubtasks: boolean
  sidebarCollapsed: boolean
}

const mutationKey = ['own-view']

// Saved for the person, who finds it as they left it on any device; the session carries it.
export const useChangeOwnView = () => {
  const queryClient = useQueryClient()
  const mutation = useMutation({
    mutationKey,
    mutationFn: (change: Partial<OwnView>) => send('/api/people/me', json('PATCH', change)),
    onSettled: () =>
      // Only once the last of several quick changes lands, so an earlier answer cannot undo a later one.
      queryClient.isMutating({ mutationKey }) === 1
        ? queryClient.invalidateQueries(sessionQuery)
        : undefined,
  })

  // Shown at once, in the same event as the click, rather than once the request starts.
  return (change: Partial<OwnView>) => {
    queryClient.setQueryData(sessionQuery.queryKey, (session) =>
      session ? { ...session, user: { ...session.user, ...change } } : session,
    )
    // A session refetch in flight would otherwise put back what this change replaces.
    void queryClient.cancelQueries(sessionQuery)
    mutation.mutate(change)
  }
}
