import { useSuspenseQuery } from '@tanstack/react-query'
import { useSearch } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { Modal, useDesktop } from '@planista/ui-kit'
import { NewTaskView } from '@/features/task-details/components/NewTaskView'
import { TaskView } from '@/features/task-details/components/TaskView'
import { useCloseTask } from '@/features/task-details/hooks/use-close-task'
import { tasksQuery } from '@/features/tasks/api/tasks'
import { newTask } from '@/features/tasks/constants/new-task'

/** The open task: a window over the view on a wide screen, the page itself on a phone. */
export const TaskDetails = () => {
  const { t } = useTranslation()
  const desktop = useDesktop()
  const close = useCloseTask()
  const { data: tasks } = useSuspenseQuery(tasksQuery)
  const taskId = useSearch({ from: '/_signed-in', select: (search) => search.zadanie })
  const task = tasks.find((candidate) => candidate.id === taskId)

  if (taskId !== newTask && task === undefined) return null

  const label =
    task === undefined
      ? t('taskDetails.newLabel')
      : t(task.parentId === null ? 'taskDetails.label' : 'taskDetails.subtaskLabel', {
          title: task.title,
        })
  const view =
    task === undefined ? (
      <NewTaskView label={label} onClose={close} />
    ) : (
      <TaskView key={task.id} task={task} label={label} onClose={close} />
    )

  if (!desktop) return view

  return (
    <Modal opened label={label} closeLabel={t('shell.close')} onClose={close}>
      {view}
    </Modal>
  )
}
