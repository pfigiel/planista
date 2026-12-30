import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import type { newTask } from '@/features/tasks/constants/new-task'

type Props = {
  /** A saved task's id, or `newTask` for one still to be written. */
  taskId: number | typeof newTask
  className?: string
  children: ReactNode
}

/** Opens a task's details over the screen, at an address the back button leaves. */
export const TaskLink = ({ taskId, className, children }: Props) => (
  <Link
    to="."
    search={(previous) => ({ ...previous, zadanie: taskId })}
    state={(previous) => ({ ...previous, taskDepth: (previous.taskDepth ?? 0) + 1 })}
    draggable={false}
    className={className}
  >
    {children}
  </Link>
)
