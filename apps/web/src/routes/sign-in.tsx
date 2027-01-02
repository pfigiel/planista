import { createFileRoute, redirect } from '@tanstack/react-router'
import { sessionQuery } from '@/features/auth/api/session-query'
import { SignInScreen } from '@/features/auth/components/SignInScreen'

export const Route = createFileRoute('/sign-in')({
  beforeLoad: async ({ context }) => {
    if ((await context.queryClient.ensureQueryData(sessionQuery)) !== null)
      throw redirect({ to: '/board' })
  },
  component: SignInScreen,
})
