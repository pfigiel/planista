import { useSuspenseQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { commentsQueryOf } from '@/features/comments/api/comments'
import { useCommentActions } from '@/features/comments/api/use-comment-actions'
import { CommentList } from '@/features/comments/components/CommentList'
import type { TaskLookups } from '@/features/tasks/hooks/use-task-lookups'

type Props = {
  taskId: number
  lookups: TaskLookups
}

/** A saved task's comments, each change sent to the API as it is made. */
export const SavedComments = ({ taskId, lookups }: Props) => {
  const { data: comments } = useSuspenseQuery(commentsQueryOf(taskId))
  const { add, change, remove } = useCommentActions(taskId)
  const [pending, setPending] = useState('')

  return (
    <CommentList
      comments={comments}
      lookups={lookups}
      pending={pending}
      onPendingChange={setPending}
      onAdd={(body) => add.mutate(body)}
      onChange={(id, body) => change.mutate({ id, body })}
      onRemove={(id) => remove.mutate(id)}
    />
  )
}
