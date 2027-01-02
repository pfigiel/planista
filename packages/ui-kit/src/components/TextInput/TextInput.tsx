import { TextInput as MantineTextInput } from '@mantine/core'
import type { KeyboardEvent, ReactNode } from 'react'

export type Props = {
  label: string
  /** Read out instead of shown, where what surrounds the field already names it. */
  hiddenLabel?: boolean
  className?: string
  type?: 'text' | 'email'
  autoComplete?: string
  readOnly?: boolean
  placeholder?: string
  /** Inside the field before the text, such as an icon saying what typing does. */
  leftSection?: ReactNode
  /** Inside the field after the text, such as a button acting on it. */
  rightSection?: ReactNode
  /** Focused as it appears, for a field the person opened to type into. */
  focusOnMount?: boolean
  error?: string
  value: string
  onChange?: (value: string) => void
  onBlur?: () => void
  onKeyDown?: (event: KeyboardEvent<HTMLInputElement>) => void
}

export const TextInput = ({
  label,
  hiddenLabel = false,
  className,
  type = 'text',
  autoComplete,
  readOnly,
  placeholder,
  leftSection,
  rightSection,
  focusOnMount,
  error,
  value,
  onChange,
  onBlur,
  onKeyDown,
}: Props) => (
  <MantineTextInput
    label={hiddenLabel ? undefined : label}
    aria-label={hiddenLabel ? label : undefined}
    className={className}
    type={type}
    autoComplete={autoComplete}
    // An address is never a sentence: no capital first letter, no spelling fixes.
    autoCapitalize={type === 'email' ? 'none' : undefined}
    spellCheck={type === 'email' ? false : undefined}
    inputMode={type === 'email' ? 'email' : undefined}
    readOnly={readOnly}
    placeholder={placeholder}
    leftSection={leftSection}
    rightSection={rightSection}
    // A button there must take clicks, which Mantine's sections let through by default.
    rightSectionPointerEvents="all"
    // eslint-disable-next-line jsx-a11y/no-autofocus -- only where the person just asked for the field
    autoFocus={focusOnMount}
    // A modal's focus trap would otherwise move focus on to its first button.
    data-autofocus={focusOnMount || undefined}
    error={error}
    // Announced as it appears, like every other message about what was typed.
    errorProps={{ role: 'alert' }}
    value={value}
    onChange={(event) => onChange?.(event.currentTarget.value)}
    onBlur={onBlur}
    onKeyDown={onKeyDown}
  />
)
