import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { sessionQuery } from '@/features/auth/api/session-query'
import { labelsQuery, projectsQuery } from '@/features/groups/api/groups'
import { peopleQuery } from '@/features/people/api/people'
import { settingsQuery } from '@/features/settings/api/settings'
import { Shell } from '@/features/shell/components/Shell'
import { tasksQuery } from '@/features/tasks/api/tasks'
import { newTask } from '@/features/tasks/constants/new-task'

const SignedInRoute = () => (
  <Shell>
    <Outlet />
  </Shell>
)

// Every route under _signed-in/ needs a session, and sends anyone without one to sign in.
export const Route = createFileRoute('/_signed-in')({
  beforeLoad: async ({ context }) => {
    if ((await context.queryClient.ensureQueryData(sessionQuery)) === null)
      throw redirect({ to: '/sign-in' })
  },
  // The task open over the screen, at an address of its own so that back closes it.
  validateSearch: (search: Record<string, unknown>): { zadanie?: number | typeof newTask } =>
    typeof search.zadanie === 'number' || search.zadanie === newTask
      ? { zadanie: search.zadanie }
      : {},
  loaderDeps: ({ search }) => ({ taskOpen: search.zadanie !== undefined }),
  // What the filters and every view read, whichever screen opens first, and an open task's details.
  loader: ({ context: { queryClient }, deps }) =>
    Promise.all([
      queryClient.ensureQueryData(peopleQuery),
      queryClient.ensureQueryData(projectsQuery),
      queryClient.ensureQueryData(labelsQuery),
      queryClient.ensureQueryData(settingsQuery),
      deps.taskOpen ? queryClient.ensureQueryData(tasksQuery) : undefined,
    ]),
  component: SignedInRoute,
})
