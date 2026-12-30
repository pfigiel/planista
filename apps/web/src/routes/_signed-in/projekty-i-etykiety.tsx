import { createFileRoute } from '@tanstack/react-router'
import { GroupsScreen } from '@/features/groups/components/GroupsScreen'

export const Route = createFileRoute('/_signed-in/projekty-i-etykiety')({
  component: GroupsScreen,
})
