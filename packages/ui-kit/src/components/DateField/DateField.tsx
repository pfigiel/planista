import clsx from 'clsx'
import { Icon } from '../Icon'
import { IconButton } from '../IconButton'
import classes from './DateField.module.css'

export type Props = {
  label: string
  /** A day, as YYYY-MM-DD. */
  value: string | null
  /** How the day reads, formatted by the app, or what to show without one. */
  text: string
  /** The clear button's name; left out where the day can't be cleared. */
  clearLabel?: string
  className?: string
  onChange: (value: string | null) => void
}

/** A day shown the app's way, picked with the browser's own date picker laid invisibly over it. */
export const DateField = ({ label, value, text, clearLabel, className, onChange }: Props) => (
  <div className={clsx(classes.root, className)}>
    <input
      type="date"
      aria-label={label}
      value={value ?? ''}
      className={classes.input}
      onClick={(event) => event.currentTarget.showPicker()}
      onChange={(event) =>
        onChange(event.currentTarget.value === '' ? null : event.currentTarget.value)
      }
    />
    <span className={clsx(classes.shown, value === null && classes.empty)}>
      <Icon name="calendar" />
      {text}
    </span>
    {value === null || clearLabel === undefined ? null : (
      <span className={classes.clear}>
        <IconButton label={clearLabel} icon="close" onClick={() => onChange(null)} />
      </span>
    )}
  </div>
)
