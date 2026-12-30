import { createFileRoute } from '@tanstack/react-router'
import { AccountScreen } from '@/features/account/components/AccountScreen'

export const Route = createFileRoute('/_signed-in/account')({
  component: AccountScreen,
})
