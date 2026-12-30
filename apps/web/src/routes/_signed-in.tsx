import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { sessionQuery } from '@/features/auth/api/session-query'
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
  component: SignedInRoute,
})
