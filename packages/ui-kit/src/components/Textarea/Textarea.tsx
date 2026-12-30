import { Textarea as MantineTextarea } from '@mantine/core'
import type { KeyboardEvent, Ref } from 'react'

export type Props = {
  label: string
  /** Read out instead of shown, where a heading beside the field already names it. */
  hiddenLabel?: boolean
  placeholder?: string
  /** Focused as it appears, for a form the person opened to type into. */
  focusOnMount?: boolean
  error?: string
  value: string
  className?: string
  classNames?: { input?: string }
  ref?: Ref<HTMLTextAreaElement>
  onChange: (value: string) => void
  onFocus?: () => void
  onBlur?: () => void
  onKeyDown?: (event: KeyboardEvent<HTMLTextAreaElement>) => void
}

/** A text field that grows with what is typed into it. */
export const Textarea = ({
  label,
  hiddenLabel = false,
  placeholder,
  focusOnMount,
  error,
  value,
  className,
  classNames,
  ref,
  onChange,
  onFocus,
  onBlur,
  onKeyDown,
}: Props) => (
  <MantineTextarea
    ref={ref}
    label={hiddenLabel ? undefined : label}
    aria-label={hiddenLabel ? label : undefined}
    placeholder={placeholder}
    // eslint-disable-next-line jsx-a11y/no-autofocus -- only where the person just asked for the form
    autoFocus={focusOnMount}
    // Mantine's windows move focus to the field marked so, rather than their first control.
    data-autofocus={focusOnMount || undefined}
    error={error}
    autosize
    minRows={1}
    value={value}
    className={className}
    classNames={classNames}
    onChange={(event) => onChange(event.currentTarget.value)}
    onFocus={onFocus}
    onBlur={onBlur}
    onKeyDown={onKeyDown}
  />
)
