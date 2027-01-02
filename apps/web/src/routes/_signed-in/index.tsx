import { createFileRoute, redirect } from '@tanstack/react-router'

// The board is where the app opens; a task open over it comes along.
export const Route = createFileRoute('/_signed-in/')({
  beforeLoad: ({ search }) => {
    throw redirect({ to: '/board', search, replace: true })
  },
})
