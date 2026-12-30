import { Textarea as MantineTextarea } from '@mantine/core'
import type { KeyboardEvent, Ref } from 'react'

export type Props = {
  label: string
  /** Read out instead of shown, where a heading beside the field already names it. */
  hiddenLabel?: boolean
  placeholder?: string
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
