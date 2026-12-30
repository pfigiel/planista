import { createFileRoute } from '@tanstack/react-router'
import { ListScreen } from '@/features/list/components/ListScreen'

export const Route = createFileRoute('/_signed-in/lista')({
  component: ListScreen,
})
