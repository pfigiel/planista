import { useSuspenseQuery } from '@tanstack/react-query'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, LinkButton, useDesktop } from '@planista/ui-kit'
import { sessionQuery } from '@/features/auth/api/session-query'
import type { Comment } from '@/features/comments/api/comments'
import { CommentList } from '@/features/comments/components/CommentList'
import { unassigned } from '@/features/filters/constants/unassigned'
import { useFilters } from '@/features/filters/contexts/filters-context'
import type { Link, LinkKind } from '@/features/links/api/links'
import { LinkList } from '@/features/links/components/LinkList'
import { DescriptionField } from '@/features/task-details/components/DescriptionField'
import { DraftSubtaskRow } from '@/features/task-details/components/DraftSubtaskRow'
import { SubtaskList } from '@/features/task-details/components/SubtaskList'
import { TaskLayout } from '@/features/task-details/components/TaskLayout'
import { TaskProperties } from '@/features/task-details/components/TaskProperties'
import { TitleField } from '@/features/task-details/components/TitleField'
import { useCreateTask, type Draft } from '@/features/task-details/hooks/use-create-task'
import type { Task, TaskChange } from '@/features/tasks/api/tasks'
import { useTaskLookups } from '@/features/tasks/hooks/use-task-lookups'

type Props = {
  label: string
  onClose: () => void
}

/** A task being written: nothing is saved until it is created, and closing throws it away. */
export const NewTaskView = ({ label, onClose }: Props) => {
  const { t } = useTranslation()
  const desktop = useDesktop()
  const lookups = useTaskLookups()
  const createTask = useCreateTask()
  const { filters } = useFilters()
  const { data: session } = useSuspenseQuery(sessionQuery)
  // Starts from the filters in use, so the new task shows in the view it was added from.
  const [fields, setFields] = useState<Draft['fields']>({
    title: '',
    description: '',
    status: 'todo',
    priority: 'normal',
    assigneeId: filters.assignee === unassigned ? null : filters.assignee,
    deadline: null,
    projectId: filters.projectId,
    labelIds: filters.labelId === null ? [] : [filters.labelId],
    repeat: null,
  })
  const [subtasks, setSubtasks] = useState<{ id: number; title: string }[]>([])
  const [links, setLinks] = useState<Link[]>([])
  const [comments, setComments] = useState<Comment[]>([])
  const [pendingSubtask, setPendingSubtask] = useState('')
  const [pendingComment, setPendingComment] = useState('')
  const [untitled, setUntitled] = useState(false)
  // Ids for what exists only here, counting down from -1 so none meets a saved one.
  const lastId = useRef(0)
  const task: Task = { ...fields, id: 0, parentId: null, finishedAt: null, commentCount: 0 }

  const nextId = () => {
    lastId.current -= 1

    return lastId.current
  }

  const change = (taskChange: TaskChange) => setFields((current) => ({ ...current, ...taskChange }))

  const saveLink = async (kind: LinkKind, otherId: number, link: Link | undefined) => {
    const other = lookups.tasks.get(otherId)

    if (other === undefined) return

    const saved = {
      id: link?.id ?? nextId(),
      kind,
      taskId: otherId,
      task: { id: other.id, title: other.title, status: other.status },
    }

    setLinks((current) =>
      link === undefined ? [...current, saved] : current.map((l) => (l.id === link.id ? saved : l)),
    )
  }

  const addComment = (body: string) =>
    setComments((current) => [
      ...current,
      {
        id: nextId(),
        taskId: 0,
        authorId: session?.user.id ?? '',
        body,
        createdAt: new Date().toISOString(),
      },
    ])

  const create = async () => {
    if (fields.title.trim() === '') {
      setUntitled(true)

      return
    }

    // Text still waiting in the subtask or comment field is kept, not lost.
    await createTask({
      fields,
      subtasks: [...subtasks.map(({ title }) => title), pendingSubtask.trim()].filter(Boolean),
      links,
      comments: [...comments.map(({ body }) => body), pendingComment.trim()].filter(Boolean),
    })
    onClose()
  }

  return (
    <TaskLayout
      label={label}
      title={
        <TitleField
          title={fields.title}
          startEditing
          invalid={untitled}
          onSave={(title) => change({ title })}
        />
      }
      main={
        <>
          <DescriptionField
            value={fields.description}
            onChange={(description) => change({ description })}
          />
          <SubtaskList
            progress={[]}
            rows={subtasks.map((subtask) => (
              <DraftSubtaskRow
                key={subtask.id}
                title={subtask.title}
                onRemove={() =>
                  setSubtasks((current) => current.filter(({ id }) => id !== subtask.id))
                }
              />
            ))}
            pending={pendingSubtask}
            onPendingChange={setPendingSubtask}
            onAdd={(title) => setSubtasks((current) => [...current, { id: nextId(), title }])}
          />
          <LinkList
            links={links}
            excludedIds={[]}
            lookups={lookups}
            onSave={saveLink}
            onRemove={(link) => setLinks((current) => current.filter(({ id }) => id !== link.id))}
          />
          <CommentList
            comments={comments}
            lookups={lookups}
            pending={pendingComment}
            onPendingChange={setPendingComment}
            onAdd={addComment}
            onChange={(id, body) =>
              setComments((current) => current.map((c) => (c.id === id ? { ...c, body } : c)))
            }
            onRemove={(id) => setComments((current) => current.filter((c) => c.id !== id))}
          />
        </>
      }
      properties={
        <TaskProperties
          task={task}
          lookups={lookups}
          onChange={change}
          onStatusChange={(status) => change({ status })}
        />
      }
      footer={
        <>
          <Button onClick={() => void create()}>{t('taskDetails.createTask')}</Button>
          {desktop ? <LinkButton onClick={onClose}>{t('tasks.cancel')}</LinkButton> : null}
        </>
      }
      onClose={onClose}
    />
  )
}
