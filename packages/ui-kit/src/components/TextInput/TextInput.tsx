import { TextInput as MantineTextInput } from '@mantine/core'

export type Props = {
  label: string
  className?: string
  type?: 'text' | 'email'
  autoComplete?: string
  readOnly?: boolean
  error?: string
  value: string
  onChange?: (value: string) => void
}

export const TextInput = ({
  label,
  className,
  type = 'text',
  autoComplete,
  readOnly,
  error,
  value,
  onChange,
}: Props) => (
  <MantineTextInput
    label={label}
    className={className}
    type={type}
    autoComplete={autoComplete}
    // An address is never a sentence: no capital first letter, no spelling fixes.
    autoCapitalize={type === 'email' ? 'none' : undefined}
    spellCheck={type === 'email' ? false : undefined}
    inputMode={type === 'email' ? 'email' : undefined}
    readOnly={readOnly}
    error={error}
    value={value}
    onChange={(event) => onChange?.(event.currentTarget.value)}
  />
)
