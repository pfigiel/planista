import { useRef, useState, type KeyboardEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Icon, IconButton, Textarea } from '@planista/ui-kit'
import classes from './TitleField.module.css'

type Props = {
  title: string
  /** For a new task, which opens with its title being typed. */
  startEditing?: boolean
  /** Set from outside when a new task is created without a title. */
  invalid?: boolean
  onSave: (title: string) => void
}

/** The title, edited in place: Enter or the check saves it, Escape brings the old one back. */
export const TitleField = ({
  title: saved,
  startEditing = false,
  invalid = false,
  onSave,
}: Props) => {
  const { t } = useTranslation()
  const field = useRef<HTMLTextAreaElement>(null)
  const [title, setTitle] = useState(saved)
  const [editing, setEditing] = useState(startEditing)
  const [empty, setEmpty] = useState(false)

  // Set when a key or the check has already dealt with the title, so leaving the field does not.
  const handled = useRef(false)

  const commit = () => {
    const trimmed = title.trim()

    if (trimmed === '') {
      setEmpty(true)

      return false
    }

    setEmpty(false)
    setTitle(trimmed)

    if (trimmed !== saved) onSave(trimmed)

    return true
  }

  const finish = () => {
    handled.current = true
    field.current?.blur()
  }

  const save = () => {
    if (commit()) finish()
    else field.current?.focus()
  }

  const restore = () => {
    setTitle(saved)
    setEmpty(false)
    finish()
  }

  const handleKey = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      save()
    } else if (event.key === 'Escape') {
      // Escape would otherwise close the window around the field as well.
      event.preventDefault()
      restore()
    }
  }

  // Leaving the field keeps a title that was typed, and never saves an empty one.
  const leave = () => {
    setEditing(false)

    if (handled.current) handled.current = false
    else if (title.trim() === '') {
      setTitle(saved)
      setEmpty(false)
    } else commit()
  }

  return (
    <div className={classes.root}>
      <div className={classes.row}>
        <Textarea
          ref={field}
          label={t('taskDetails.title')}
          hiddenLabel
          placeholder={t('taskDetails.titlePlaceholder')}
          value={title}
          focusOnMount={startEditing}
          classNames={{ input: classes.input }}
          className={classes.field}
          onChange={setTitle}
          onFocus={() => setEditing(true)}
          onBlur={leave}
          onKeyDown={handleKey}
        />
        {editing ? (
          // Leaving the field saves the title, so pressing the check saves it whichever comes first.
          <IconButton label={t('taskDetails.saveTitle')} icon="check" onClick={save} />
        ) : (
          <button
            type="button"
            aria-label={t('taskDetails.editTitle')}
            title={t('taskDetails.editTitle')}
            className={classes.edit}
            onClick={() => field.current?.focus()}
          >
            <Icon name="pencil" />
          </button>
        )}
      </div>
      {empty || (invalid && title.trim() === '') ? (
        <p role="alert" className={classes.error}>
          {t('taskDetails.titleEmpty')}
        </p>
      ) : null}
    </div>
  )
}
