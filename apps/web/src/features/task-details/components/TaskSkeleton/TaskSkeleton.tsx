import { Skeleton } from '@planista/ui-kit'
import { TaskLayout } from '@/features/task-details/components/TaskLayout'
import classes from './TaskSkeleton.module.css'

type Props = {
  label: string
  onClose: () => void
}

// One block per field in the panel: status, person, priority, deadline, project, labels.
const fields = [1, 2, 3, 4, 5, 6]

/** The task's layout with blocks where its content goes, while that content loads. */
export const TaskSkeleton = ({ label, onClose }: Props) => (
  <TaskLayout
    label={label}
    title={<Skeleton className={classes.title} />}
    main={
      <div className={classes.main}>
        <Skeleton className={classes.description} />
        <Skeleton className={classes.section} />
        <Skeleton className={classes.section} />
      </div>
    }
    properties={
      <div className={classes.fields}>
        {fields.map((field) => (
          <Skeleton key={field} className={classes.field} />
        ))}
      </div>
    }
    onClose={onClose}
  />
)
