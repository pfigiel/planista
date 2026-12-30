import { useMutation, useQueryClient } from '@tanstack/react-query'
import { deleteTask, tasksQuery } from '@/features/tasks/api/tasks'

// The task and its subtasks leave the views at once; the API removes its comments and links too.
export const useDeleteTask = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteTask,
    onMutate: async (id) => {
      await queryClient.cancelQueries(tasksQuery)
      queryClient.setQueryData(tasksQuery.queryKey, (tasks) =>
        tasks?.filter((task) => task.id !== id && task.parentId !== id),
      )
    },
    onSettled: () => queryClient.invalidateQueries(),
  })
}
