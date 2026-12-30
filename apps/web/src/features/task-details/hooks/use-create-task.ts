import { useQueryClient } from '@tanstack/react-query'
import { json, send } from '@/api/requests'
import type { Link } from '@/features/links/api/links'
import { createTask, type Task, type TaskChange } from '@/features/tasks/api/tasks'

export type Draft = {
  fields: Required<Omit<TaskChange, 'repeat'>> & Pick<Task, 'repeat'>
  subtasks: string[]
  links: Link[]
  /** Their bodies, in the order they were written. */
  comments: string[]
}

/** Saves a new task with everything written into it. A link the API refuses is left out. */
export const useCreateTask = () => {
  const queryClient = useQueryClient()

  return async ({ fields, subtasks, links, comments }: Draft) => {
    const task = await createTask(fields)

    await Promise.all(subtasks.map((title) => createTask({ parentId: task.id, title })))
    await Promise.allSettled(
      links.map((link) =>
        send(`/api/tasks/${task.id}/links`, json('POST', { kind: link.kind, taskId: link.taskId })),
      ),
    )
    // One after another, so they keep the order they were written in.
    for (const body of comments)
      await send(`/api/tasks/${task.id}/comments`, json('POST', { body }))

    await queryClient.invalidateQueries()
  }
}
