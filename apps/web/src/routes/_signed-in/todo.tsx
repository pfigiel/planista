import { createFileRoute } from '@tanstack/react-router'
import { todosQuery } from '@/features/todos/api/todos'
import { TodoScreen } from '@/features/todos/components/TodoScreen'

export const Route = createFileRoute('/_signed-in/todo')({
  loader: ({ context: { queryClient } }) => queryClient.ensureQueryData(todosQuery),
  component: TodoScreen,
})
