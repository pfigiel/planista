import { PasswordInput as MantinePasswordInput } from '@mantine/core'
import { useState } from 'react'
import classes from './PasswordInput.module.css'

export type Props = {
  label: string
  /** The eye button's name while the password is hidden, and while it is shown. */
  showLabel: string
  hideLabel: string
  autoComplete: 'current-password' | 'new-password'
  error?: string
  value: string
  onChange: (value: string) => void
}

const Eye = ({ crossed }: { crossed: boolean }) => (
  <svg
    aria-hidden="true"
    width="22"
    height="22"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.3"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8z" />
    <circle cx="8" cy="8" r="2" />
    {crossed ? <path d="M2.5 13.5l11-11" /> : null}
  </svg>
)

export const PasswordInput = ({
  label,
  showLabel,
  hideLabel,
  autoComplete,
  error,
  value,
  onChange,
}: Props) => {
  const [visible, setVisible] = useState(false)
  const toggleLabel = visible ? hideLabel : showLabel

  return (
    <MantinePasswordInput
      label={label}
      autoComplete={autoComplete}
      error={error}
      value={value}
      visible={visible}
      onVisibilityChange={setVisible}
      // Crossed out while the password is visible.
      visibilityToggleIcon={({ reveal }) => <Eye crossed={reveal} />}
      visibilityToggleButtonProps={{
        'aria-label': toggleLabel,
        title: toggleLabel,
        // Mantine leaves the eye out of the tab order; keyboard users need it too.
        tabIndex: 0,
      }}
      classNames={{ visibilityToggle: classes.toggle }}
      onChange={(event) => onChange(event.currentTarget.value)}
    />
  )
}
