import { useSuspenseQuery } from '@tanstack/react-query'
import { linksQueryOf, type Link, type LinkKind } from '@/features/links/api/links'
import { useRemoveLink } from '@/features/links/api/use-remove-link'
import { useSaveLink } from '@/features/links/api/use-save-link'
import { LinkList } from '@/features/links/components/LinkList'
import type { Task } from '@/features/tasks/api/tasks'
import type { TaskLookups } from '@/features/tasks/hooks/use-task-lookups'

type Props = {
  task: Task
  lookups: TaskLookups
}

/** A saved task's links, each change sent to the API as it is made. */
export const SavedLinks = ({ task, lookups }: Props) => {
  const { data: links } = useSuspenseQuery(linksQueryOf(task.id))
  const saveLink = useSaveLink()
  const removeLink = useRemoveLink()

  const save = async (kind: LinkKind, otherId: number, link: Link | undefined) => {
    await saveLink.mutateAsync({ taskId: task.id, linkId: link?.id, kind, otherId })
  }

  return (
    <LinkList
      links={links}
      excludedIds={[
        task.id,
        ...(task.parentId === null ? [] : [task.parentId]),
        ...(lookups.subtasks.get(task.id) ?? []).map(({ id }) => id),
      ]}
      lookups={lookups}
      onSave={save}
      onRemove={(link) => removeLink.mutate({ taskId: task.id, linkId: link.id })}
    />
  )
}
