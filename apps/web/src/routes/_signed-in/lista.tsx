import { createFileRoute } from '@tanstack/react-router'
import { ListScreen } from '@/features/list/components/ListScreen'
import { tasksQuery } from '@/features/tasks/api/tasks'

export const Route = createFileRoute('/_signed-in/lista')({
  loader: ({ context: { queryClient } }) => queryClient.ensureQueryData(tasksQuery),
  component: ListScreen,
})
