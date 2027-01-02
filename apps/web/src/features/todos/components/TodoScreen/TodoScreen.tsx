import { useSuspenseQuery } from '@tanstack/react-query'
import clsx from 'clsx'
import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Heading, Icon, IconButton, TextInput, useDisclosure } from '@planista/ui-kit'
import { priorityRanks } from '@/features/tasks/constants/task-fields'
import { todosQuery, type Todo } from '@/features/todos/api/todos'
import { useTodoActions } from '@/features/todos/api/use-todo-actions'
import { TodoEditor } from '@/features/todos/components/TodoEditor'
import { TodoRow } from '@/features/todos/components/TodoRow'
import classes from './TodoScreen.module.css'

/** The person's daily to-dos, highest priority first, each ticked for today. */
export const TodoScreen = () => {
  const { t } = useTranslation()
  const { data: todos } = useSuspenseQuery(todosQuery)
  const actions = useTodoActions()
  const [pending, setPending] = useState('')
  const [editedId, setEditedId] = useState<number>()
  const [editorOpened, editor] = useDisclosure(false)
  // Sorting is stable, so equal priorities keep the API's order, oldest first.
  const sorted = todos.toSorted((a, b) => priorityRanks[b.priority] - priorityRanks[a.priority])
  const open = sorted.filter((todo) => !todo.doneToday)
  const done = sorted.filter((todo) => todo.doneToday)

  const add = (event?: FormEvent) => {
    event?.preventDefault()

    if (pending.trim() === '') return

    actions.create(pending.trim())
    setPending('')
  }

  const edit = (id: number) => {
    setEditedId(id)
    editor.open()
  }

  const rowsOf = (shown: Todo[]) =>
    shown.map((todo) => (
      <TodoRow
        key={todo.id}
        todo={todo}
        onTick={(ticked) => actions.tick(todo.id, ticked)}
        onOpen={() => edit(todo.id)}
      />
    ))

  return (
    <div className={classes.root}>
      <header className={classes.header}>
        <Heading order={1} size="md">
          {t('todos.title')}
        </Heading>
        <p className={classes.intro}>{t('todos.intro')}</p>
      </header>
      <form onSubmit={add}>
        <TextInput
          label={t('todos.add')}
          hiddenLabel
          placeholder={t('todos.add')}
          value={pending}
          leftSection={<Icon name="plus" />}
          rightSection={<IconButton label={t('todos.confirmAdd')} icon="check" onClick={add} />}
          onChange={setPending}
        />
      </form>
      {open.length > 0 ? (
        <ul data-surface aria-label={t('todos.title')} className={classes.list}>
          {rowsOf(open)}
        </ul>
      ) : (
        <p className={classes.empty}>{done.length === 0 ? t('todos.empty') : t('todos.allDone')}</p>
      )}
      {done.length === 0 ? null : (
        <section className={classes.done}>
          <h2 className={classes.doneHeading}>
            <Icon name="check" />
            {t('todos.doneToday')}
          </h2>
          <ul aria-label={t('todos.doneToday')} className={clsx(classes.list, classes.doneList)}>
            {rowsOf(done)}
          </ul>
        </section>
      )}
      <TodoEditor
        opened={editorOpened}
        todo={todos.find((todo) => todo.id === editedId)}
        onClose={editor.close}
      />
    </div>
  )
}
