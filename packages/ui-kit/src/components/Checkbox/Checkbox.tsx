import { Checkbox as MantineCheckbox } from '@mantine/core'
import classes from './Checkbox.module.css'

export type Props = {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
}

export const Checkbox = ({ label, checked, onChange }: Props) => (
  <MantineCheckbox
    label={label}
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
