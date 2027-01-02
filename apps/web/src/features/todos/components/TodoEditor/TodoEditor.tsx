import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Button,
  LinkButton,
  Modal,
  Select,
  Sheet,
  Textarea,
  TextInput,
  useConfirm,
  useDesktop,
} from '@planista/ui-kit'
import { priorityRanks, type Priority } from '@/features/tasks/constants/task-fields'
import type { Todo, TodoFields } from '@/features/todos/api/todos'
import { useTodoActions } from '@/features/todos/api/use-todo-actions'
import classes from './TodoEditor.module.css'

const priorities = (Object.keys(priorityRanks) as Priority[]).reverse()

const blank: TodoFields = { title: '', description: '', priority: 'normal' }

type FormProps = {
  /** The to-do to change, or `new` for one to add. */
  todo: Todo | 'new'
  onDone: () => void
}

// Saved as a whole by its button, so closing the window any other way leaves the to-do as it was.
const TodoForm = ({ todo, onDone }: FormProps) => {
  const { t } = useTranslation()
  const confirm = useConfirm()
  const actions = useTodoActions()
  const start = todo === 'new' ? blank : todo
  const [title, setTitle] = useState(start.title)
  const [description, setDescription] = useState(start.description)
  const [priority, setPriority] = useState<Priority>(start.priority)
  const [invalid, setInvalid] = useState(false)

  const save = (event: FormEvent) => {
    event.preventDefault()

    if (title.trim() === '') return setInvalid(true)

    const fields = { title: title.trim(), description, priority }

    if (todo === 'new') actions.create(fields)
    else actions.change(todo.id, fields)

    onDone()
  }

  const drop = async (todo: Todo) => {
    const agreed = await confirm({
      title: t('todos.deleteTitle', { title: todo.title }),
      text: t('todos.deleteText'),
      yes: t('todos.delete'),
      no: t('tasks.cancel'),
    })

    if (!agreed) return

    actions.remove(todo.id)
    onDone()
  }

  return (
    <form className={classes.form} onSubmit={save}>
      <TextInput
        label={t('todos.fields.title')}
        focusOnMount={todo === 'new'}
        value={title}
        error={invalid && title.trim() === '' ? t('todos.titleEmpty') : undefined}
        onChange={setTitle}
      />
      <Textarea
        label={t('todos.fields.description')}
        value={description}
        onChange={setDescription}
      />
      <Select
        label={t('todos.fields.priority')}
        options={priorities.map((value) => ({
          value,
          label: t(`taskDetails.priorities.${value}`),
        }))}
        value={priority}
        // Only the priorities above can come back.
        onChange={(value) => setPriority(value as Priority)}
      />
      <div className={classes.actions}>
        <Button type="submit">{t('todos.save')}</Button>
        {todo === 'new' ? null : (
          <LinkButton onClick={() => void drop(todo)}>{t('todos.delete')}</LinkButton>
        )}
      </div>
    </form>
  )
}

type Props = {
  opened: boolean
  /** `new` for one to add; kept after closing, so the window's content stays while it fades out. */
  todo: Todo | 'new' | undefined
  onClose: () => void
}

/** A to-do's fields in a small window on a wide screen, and a panel from the bottom on a phone. */
export const TodoEditor = ({ opened, todo, onClose }: Props) => {
  const { t } = useTranslation()
  const desktop = useDesktop()
  const title = todo === 'new' ? t('todos.newEditor') : t('todos.editor')
  // Keyed, so opening another to-do starts from what it holds.
  const form =
    todo === undefined ? null : (
      <TodoForm key={todo === 'new' ? 'new' : todo.id} todo={todo} onDone={onClose} />
    )

  if (!desktop)
    return (
      <Sheet opened={opened} title={title} closeLabel={t('shell.close')} onClose={onClose}>
        {form}
      </Sheet>
    )

  return (
    <Modal
      opened={opened}
      label={title}
      closeLabel={t('shell.close')}
      classNames={{ content: classes.window }}
      onClose={onClose}
    >
      <div className={classes.body}>
        <h2 className={classes.heading}>{title}</h2>
        {form}
      </div>
    </Modal>
  )
}
