import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { Status } from '@/features/tasks/constants/task-fields'
import { changeTask, tasksQuery } from './tasks'

type Change = { id: number; status: Status }

// The card moves at once and moves back if the API refuses.
export const useChangeStatus = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, status }: Change) => changeTask(id, { status }),
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries(tasksQuery)
      const before = queryClient.getQueryData(tasksQuery.queryKey)

      queryClient.setQueryData(tasksQuery.queryKey, (tasks) =>
        tasks?.map((task) => (task.id === id ? { ...task, status } : task)),
      )

      return { before }
    },
    onError: (_error, _change, context) =>
      queryClient.setQueryData(tasksQuery.queryKey, context?.before),
    onSettled: () => queryClient.invalidateQueries(tasksQuery),
  })
}
