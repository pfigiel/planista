import { useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useConfirm } from '@planista/ui-kit'
import { tasksQuery, type Task } from '@/features/tasks/api/tasks'
import { useChangeTask } from '@/features/tasks/api/use-change-task'
import type { Status } from '@/features/tasks/constants/task-fields'

/** Changes a task's status, first asking whether to finish a task whose subtasks are still open. */
export const useMoveTask = () => {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const confirm = useConfirm()
  const changeTask = useChangeTask()

  return async (task: Task, status: Status) => {
    if (task.status === status) return

    const open = (queryClient.getQueryData(tasksQuery.queryKey) ?? []).filter(
      (other) => other.parentId === task.id && other.status !== 'done',
    ).length

    if (
      status === 'done' &&
      open > 0 &&
      !(await confirm({
        title: t('tasks.finishOpen.title'),
        text: t('tasks.finishOpen.text', { count: open }),
        yes: t('tasks.finishOpen.yes'),
        no: t('tasks.cancel'),
      }))
    )
      return

    changeTask.mutate({ id: task.id, change: { status } })
  }
}
