import { Checkbox as MantineCheckbox } from '@mantine/core'
import classes from './Checkbox.module.css'

export type Props = {
  label: string
  /** For a box whose row already says what it ticks; the label is then only read out. */
  hiddenLabel?: boolean
  checked: boolean
  onChange: (checked: boolean) => void
}

export const Checkbox = ({ label, hiddenLabel = false, checked, onChange }: Props) => (
  <MantineCheckbox
    label={hiddenLabel ? undefined : label}
    aria-label={hiddenLabel ? label : undefined}
    checked={checked}
    classNames={{
      root: classes.root,
      body: classes.body,
      input: classes.input,
      icon: classes.icon,
      label: classes.label,
    }}
    onChange={(event) => onChange(event.currentTarget.checked)}
  />
)
