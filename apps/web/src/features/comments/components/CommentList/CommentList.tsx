import { useSuspenseQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Avatar, Button, LinkButton, Textarea, useConfirm } from '@planista/ui-kit'
import { sessionQuery } from '@/features/auth/api/session-query'
import { commentsQueryOf, type Comment } from '@/features/comments/api/comments'
import { useCommentActions } from '@/features/comments/api/use-comment-actions'
import type { TaskLookups } from '@/features/tasks/hooks/use-task-lookups'
import { dayOf } from '@/features/tasks/utils/day-of'
import { formatDay } from '@/locales/format-day'
import { formatTime } from '@/locales/format-time'
import classes from './CommentList.module.css'

type Props = {
  taskId: number
  lookups: TaskLookups
}

/** A task's comments, oldest first; each person edits and deletes only their own. */
export const CommentList = ({ taskId, lookups }: Props) => {
  const { t } = useTranslation()
  const confirm = useConfirm()
  const { data: comments } = useSuspenseQuery(commentsQueryOf(taskId))
  const { data: session } = useSuspenseQuery(sessionQuery)
  const { add, change, remove } = useCommentActions(taskId)
  const [draft, setDraft] = useState('')
  const [editing, setEditing] = useState<{ id: number; body: string }>()

  const addComment = () => {
    if (draft.trim() === '') return

    add.mutate(draft.trim())
    setDraft('')
  }

  const saveEdit = () => {
    if (editing === undefined || editing.body.trim() === '') return

    change.mutate({ id: editing.id, body: editing.body.trim() })
    setEditing(undefined)
  }

  const deleteComment = async (comment: Comment) => {
    if (
      await confirm({
        title: t('comments.delete.title'),
        text: t('comments.delete.text'),
        yes: t('comments.delete.yes'),
        no: t('tasks.cancel'),
      })
    )
      remove.mutate(comment.id)
  }

  const commentOf = (comment: Comment) => {
    const author = lookups.people.get(comment.authorId)
    const created = new Date(comment.createdAt)

    return (
      <article key={comment.id} className={classes.comment}>
        <Avatar
          name={author?.name ?? '?'}
          colour={author?.avatarColour ?? 0}
          className={classes.avatar}
        />
        <div className={classes.content}>
          <div className={classes.meta}>
            <span className={classes.author}>{author?.name}</span>
            <span className={classes.when}>
              {formatDay(dayOf(created))}, {formatTime(created)}
            </span>
          </div>
          {editing?.id === comment.id ? (
            <div className={classes.edit}>
              <Textarea
                label={t('comments.edit')}
                hiddenLabel
                value={editing.body}
                classNames={{ input: classes.input }}
                onChange={(body) => setEditing({ id: comment.id, body })}
              />
              <div className={classes.actions}>
                <Button onClick={saveEdit}>{t('comments.save')}</Button>
                <LinkButton onClick={() => setEditing(undefined)}>{t('tasks.cancel')}</LinkButton>
              </div>
            </div>
          ) : (
            <>
              <p className={classes.body}>{comment.body}</p>
              {comment.authorId === session?.user.id ? (
                <div className={classes.own}>
                  <LinkButton onClick={() => setEditing({ id: comment.id, body: comment.body })}>
                    {t('comments.editAction')}
                  </LinkButton>
                  <LinkButton onClick={() => void deleteComment(comment)}>
                    {t('comments.deleteAction')}
                  </LinkButton>
                </div>
              ) : null}
            </>
          )}
        </div>
      </article>
    )
  }

  return (
    <section className={classes.root}>
      <div className={classes.heading}>
        <h3 className={classes.title}>{t('comments.title')}</h3>
        {comments.length === 0 ? null : <span className={classes.count}>{comments.length}</span>}
      </div>
      <div className={classes.list}>
        {comments.map(commentOf)}
        <div className={classes.comment}>
          {session === null ? null : (
            <Avatar
              name={session.user.name}
              colour={session.user.avatarColour}
              className={classes.avatar}
            />
          )}
          <div className={classes.new}>
            <Textarea
              label={t('comments.new')}
              hiddenLabel
              placeholder={t('comments.placeholder')}
              value={draft}
              className={classes.newField}
              classNames={{ input: classes.input }}
              onChange={setDraft}
            />
            {draft.trim() === '' ? null : <Button onClick={addComment}>{t('comments.add')}</Button>}
          </div>
        </div>
      </div>
    </section>
  )
}
