import { createFileRoute } from '@tanstack/react-router'
import { BoardScreen } from '@/features/board/components/BoardScreen'
import { tasksQuery } from '@/features/tasks/api/tasks'

export const Route = createFileRoute('/_signed-in/board')({
  loader: ({ context: { queryClient } }) => queryClient.ensureQueryData(tasksQuery),
  component: BoardScreen,
})
