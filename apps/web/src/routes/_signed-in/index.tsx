import { createFileRoute } from '@tanstack/react-router'
import { BoardScreen } from '@/features/board/components/BoardScreen'

export const Route = createFileRoute('/_signed-in/')({
  component: BoardScreen,
})
