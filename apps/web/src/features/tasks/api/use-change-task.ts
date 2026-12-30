import { useMutation, useQueryClient } from '@tanstack/react-query'
import { changeTask, tasksQuery, type TaskChange } from './tasks'

type Change = { id: number; change: TaskChange }

// The change shows at once and is undone if the API refuses it.
export const useChangeTask = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, change }: Change) => changeTask(id, change),
    onMutate: async ({ id, change }) => {
      await queryClient.cancelQueries(tasksQuery)
      const before = queryClient.getQueryData(tasksQuery.queryKey)

      queryClient.setQueryData(tasksQuery.queryKey, (tasks) =>
        tasks?.map((task) => (task.id === id ? { ...task, ...change } : task)),
      )

      return { before }
    },
    onError: (_error, _change, context) =>
      queryClient.setQueryData(tasksQuery.queryKey, context?.before),
    // Projects and labels count their tasks.
    onSettled: () => queryClient.invalidateQueries(),
  })
}
