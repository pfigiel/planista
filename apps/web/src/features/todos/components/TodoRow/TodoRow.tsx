import { useTranslation } from 'react-i18next'
import { Checkbox } from '@planista/ui-kit'
import { PriorityBars } from '@/features/tasks/components/PriorityBars'
import type { Todo } from '@/features/todos/api/todos'
import classes from './TodoRow.module.css'

type Props = {
  todo: Todo
  onTick: (done: boolean) => void
  onOpen: () => void
}

/** A to-do ticked in place, with its description; the text opens it. */
export const TodoRow = ({ todo, onTick, onOpen }: Props) => {
  const { t } = useTranslation()

  return (
    <li className={classes.root}>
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
          <span className={classes.description}>{todo.description}</span>
        )}
      </button>
      <PriorityBars priority={todo.priority} finished={todo.doneToday} />
    </li>
  )
}
