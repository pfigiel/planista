import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { sessionQuery } from '@/features/auth/api/session-query'
import { labelsQuery, projectsQuery } from '@/features/groups/api/groups'
import { peopleQuery } from '@/features/people/api/people'
import { settingsQuery } from '@/features/settings/api/settings'
import { Shell } from '@/features/shell/components/Shell'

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
  // What the filters and every view read, whichever screen opens first.
  loader: ({ context: { queryClient } }) =>
    Promise.all([
      queryClient.ensureQueryData(peopleQuery),
      queryClient.ensureQueryData(projectsQuery),
      queryClient.ensureQueryData(labelsQuery),
      queryClient.ensureQueryData(settingsQuery),
    ]),
  component: SignedInRoute,
})
