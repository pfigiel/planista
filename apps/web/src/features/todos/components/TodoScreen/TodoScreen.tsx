import { useSuspenseQuery } from '@tanstack/react-query'
import clsx from 'clsx'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, Heading, Icon, useDesktop, useDisclosure } from '@planista/ui-kit'
import { ActionBar } from '@/features/shell/components/ActionBar'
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
  const desktop = useDesktop()
  const actions = useTodoActions()
  // A to-do's id, or `new` while one is being written.
  const [edited, setEdited] = useState<number | 'new'>()
  const [editorOpened, editor] = useDisclosure(false)
  // Sorting is stable, so equal priorities keep the API's order, oldest first.
  const sorted = todos.toSorted((a, b) => priorityRanks[b.priority] - priorityRanks[a.priority])
  const open = sorted.filter((todo) => !todo.doneToday)
  const done = sorted.filter((todo) => todo.doneToday)

  const edit = (which: number | 'new') => {
    setEdited(which)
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
        <div className={classes.heading}>
          <Heading order={1} size="md">
            {t('todos.title')}
          </Heading>
          <p className={classes.intro}>{t('todos.intro')}</p>
        </div>
        {desktop ? (
          <Button onClick={() => edit('new')}>
            <Icon name="plus" />
            {t('todos.new')}
          </Button>
        ) : (
          <ActionBar>
            <ActionBar.Item icon="plus" label={t('shell.add')} main onClick={() => edit('new')} />
          </ActionBar>
        )}
      </header>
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
        todo={edited === 'new' ? 'new' : todos.find((todo) => todo.id === edited)}
        onClose={editor.close}
      />
    </div>
  )
}
