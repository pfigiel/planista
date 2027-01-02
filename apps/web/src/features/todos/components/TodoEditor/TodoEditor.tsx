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
import type { Todo } from '@/features/todos/api/todos'
import { useTodoActions } from '@/features/todos/api/use-todo-actions'
import classes from './TodoEditor.module.css'

const priorities = (Object.keys(priorityRanks) as Priority[]).reverse()

type FormProps = {
  todo: Todo
  onDone: () => void
}

// Saved as a whole by its button, so closing the window any other way leaves the to-do as it was.
const TodoForm = ({ todo, onDone }: FormProps) => {
  const { t } = useTranslation()
  const confirm = useConfirm()
  const actions = useTodoActions()
  const [title, setTitle] = useState(todo.title)
  const [description, setDescription] = useState(todo.description)
  const [priority, setPriority] = useState(todo.priority)
  const [invalid, setInvalid] = useState(false)

  const save = (event: FormEvent) => {
    event.preventDefault()

    if (title.trim() === '') return setInvalid(true)

    actions.change(todo.id, { title: title.trim(), description, priority })
    onDone()
  }

  const drop = async () => {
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
        <LinkButton onClick={() => void drop()}>{t('todos.delete')}</LinkButton>
      </div>
    </form>
  )
}

type Props = {
  opened: boolean
  /** Kept after closing, so the window's content stays while it fades out. */
  todo: Todo | undefined
  onClose: () => void
}

/** A to-do's fields in a small window on a wide screen, and a panel from the bottom on a phone. */
export const TodoEditor = ({ opened, todo, onClose }: Props) => {
  const { t } = useTranslation()
  const desktop = useDesktop()
  // Keyed, so opening another to-do starts from what it holds.
  const form = todo === undefined ? null : <TodoForm key={todo.id} todo={todo} onDone={onClose} />

  if (!desktop)
    return (
      <Sheet
        opened={opened}
        title={t('todos.editor')}
        closeLabel={t('shell.close')}
        onClose={onClose}
      >
        {form}
      </Sheet>
    )

  return (
    <Modal
      opened={opened}
      label={t('todos.editor')}
      closeLabel={t('shell.close')}
      classNames={{ content: classes.window }}
      onClose={onClose}
    >
      <div className={classes.body}>
        <h2 className={classes.heading}>{t('todos.editor')}</h2>
        {form}
      </div>
    </Modal>
  )
}
