import clsx from 'clsx'
import { useTranslation } from 'react-i18next'
import { Checkbox, Icon } from '@planista/ui-kit'
import { PriorityBars } from '@/features/tasks/components/PriorityBars'
import type { Todo } from '@/features/todos/api/todos'
import classes from './TodoRow.module.css'

type Props = {
  todo: Todo
  onTick: (done: boolean) => void
  onOpen: () => void
}

/** A to-do ticked in place; its title opens it. */
export const TodoRow = ({ todo, onTick, onOpen }: Props) => {
  const { t } = useTranslation()

  return (
    <li className={clsx(classes.root, todo.doneToday && classes.done)}>
      <Checkbox
        label={t('todos.done', { title: todo.title })}
        hiddenLabel
        checked={todo.doneToday}
        onChange={onTick}
      />
      <button
        type="button"
        aria-label={t('todos.open', { title: todo.title })}
        className={classes.open}
        onClick={onOpen}
      >
        <span className={classes.title}>{todo.title}</span>
        {todo.description === '' ? null : (
          <span role="img" aria-label={t('todos.hasDescription')} className={classes.note}>
            <Icon name="list" />
          </span>
        )}
      </button>
      <PriorityBars priority={todo.priority} finished={todo.doneToday} />
    </li>
  )
}
