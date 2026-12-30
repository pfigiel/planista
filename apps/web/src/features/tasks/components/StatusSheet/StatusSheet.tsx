import { useTranslation } from 'react-i18next'
import { Sheet } from '@planista/ui-kit'
import type { Task } from '@/features/tasks/api/tasks'
import { useChangeStatus } from '@/features/tasks/api/use-change-status'
import { statuses, type Status } from '@/features/tasks/constants/task-fields'

type Props = {
  opened: boolean
  /** Kept by the caller after closing, so the panel's text stays while it slides away. */
  task: Task | undefined
  onClose: () => void
}

/** The phone's way to change a task's status: every status, the current one marked. */
export const StatusSheet = ({ opened, task, onClose }: Props) => {
  const { t } = useTranslation()
  const changeStatus = useChangeStatus()

  const moveTo = (status: Status) => {
    onClose()

    if (task !== undefined) changeStatus.mutate({ id: task.id, status })
  }

  return (
    <Sheet
      opened={opened}
      title={t('tasks.move', { title: task?.title ?? '' })}
      closeLabel={t('shell.close')}
      onClose={onClose}
    >
      {statuses.map((status) => (
        <Sheet.Option
          key={status}
          current={status === task?.status}
          disabled={status === task?.status}
          detail={status === task?.status ? t('tasks.currentStatus') : undefined}
          onClick={() => moveTo(status)}
        >
          {t(`tasks.status.${status}`)}
        </Sheet.Option>
      ))}
    </Sheet>
  )
}
