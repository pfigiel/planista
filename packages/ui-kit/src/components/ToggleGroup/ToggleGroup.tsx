import { UnstyledButton } from '@mantine/core'
import classes from './ToggleGroup.module.css'

type Option = {
  value: string
  /** Shown on the button, such as "Pn". */
  text: string
  /** Read out in full, such as "poniedziałek". */
  label: string
}

export type Props = {
  label: string
  options: Option[]
  value: string[]
  onChange: (value: string[]) => void
}

/** A row of buttons each turned on or off, at least one staying on. */
export const ToggleGroup = ({ label, options, value, onChange }: Props) => {
  const toggle = (picked: string) => {
    const next = value.includes(picked) ? value.filter((v) => v !== picked) : [...value, picked]

    if (next.length > 0) onChange(next)
  }

  return (
    <div role="group" aria-label={label} className={classes.root}>
      {options.map((option) => (
        <UnstyledButton
          key={option.value}
          aria-pressed={value.includes(option.value)}
          aria-label={option.label}
          className={classes.button}
          onClick={() => toggle(option.value)}
        >
          {option.text}
        </UnstyledButton>
      ))}
    </div>
  )
}
