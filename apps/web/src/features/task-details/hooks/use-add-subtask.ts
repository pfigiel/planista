import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createTask, tasksQuery } from '@/features/tasks/api/tasks'

export const useAddSubtask = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ parentId, title }: { parentId: number; title: string }) =>
      createTask({ parentId, title }),
    onSettled: () => queryClient.invalidateQueries(tasksQuery),
  })
}
