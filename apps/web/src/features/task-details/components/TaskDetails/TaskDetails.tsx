import { useSuspenseQuery } from '@tanstack/react-query'
import { useSearch } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { Modal, useDesktop } from '@planista/ui-kit'
import { TaskView } from '@/features/task-details/components/TaskView'
import { useCloseTask } from '@/features/task-details/hooks/use-close-task'
import { tasksQuery } from '@/features/tasks/api/tasks'

/** The open task: a window over the view on a wide screen, the page itself on a phone. */
export const TaskDetails = () => {
  const { t } = useTranslation()
  const desktop = useDesktop()
  const close = useCloseTask()
  const { data: tasks } = useSuspenseQuery(tasksQuery)
  const taskId = useSearch({ from: '/_signed-in', select: (search) => search.zadanie })
  const task = tasks.find((candidate) => candidate.id === taskId)

  if (task === undefined) return null

  const label = t(task.parentId === null ? 'taskDetails.label' : 'taskDetails.subtaskLabel', {
    title: task.title,
  })

  if (!desktop) return <TaskView key={task.id} task={task} label={label} onClose={close} />

  return (
    <Modal opened label={label} closeLabel={t('shell.close')} onClose={close}>
      <TaskView key={task.id} task={task} label={label} onClose={close} />
    </Modal>
  )
}
