import { useRef, useState, type KeyboardEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Textarea } from '@planista/ui-kit'
import classes from './TitleField.module.css'

type Props = {
  title: string
  /** For a new task, which opens with its title being typed. */
  startEditing?: boolean
  /** Set from outside when a new task is created without a title. */
  invalid?: boolean
  onSave: (title: string) => void
}

/** The title, always editable: leaving it or Enter saves it, Escape brings the old one back. */
export const TitleField = ({
  title: saved,
  startEditing = false,
  invalid = false,
  onSave,
}: Props) => {
  const { t } = useTranslation()
  const field = useRef<HTMLTextAreaElement>(null)
  const [title, setTitle] = useState(saved)
  // Set by Escape, whose restored title has not rendered yet when the field is left.
  const restoring = useRef(false)

  // Leaving the field keeps a title that was typed, and never saves an empty one.
  const leave = () => {
    const trimmed = title.trim()

    if (restoring.current) {
      restoring.current = false

      return
    }

    if (trimmed === '') return setTitle(saved)

    setTitle(trimmed)

    if (trimmed !== saved) onSave(trimmed)
  }

  const handleKey = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      field.current?.blur()
    } else if (event.key === 'Escape') {
      // Escape would otherwise close the window around the field as well.
      event.preventDefault()
      restoring.current = true
      setTitle(saved)
      field.current?.blur()
    }
  }

  return (
    <div className={classes.root}>
      <Textarea
        ref={field}
        label={t('taskDetails.title')}
        hiddenLabel
        placeholder={t('taskDetails.titlePlaceholder')}
        value={title}
        focusOnMount={startEditing}
        classNames={{ input: classes.input }}
        onChange={setTitle}
        onBlur={leave}
        onKeyDown={handleKey}
      />
      {invalid && title.trim() === '' ? (
        <p role="alert" className={classes.error}>
          {t('taskDetails.titleEmpty')}
        </p>
      ) : null}
    </div>
  )
}
