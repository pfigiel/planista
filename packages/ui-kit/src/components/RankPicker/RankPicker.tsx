import { UnstyledButton } from '@mantine/core'
import classes from './RankPicker.module.css'

type Option<Value extends string> = { value: Value; label: string }

export type Props<Value extends string> = {
  label: string
  options: Option<Value>[]
  /** The options turned on, first ranked first. */
  value: Value[]
  onChange: (value: Value[]) => void
}

/** A row of buttons each turned on or off, numbered in the order they were turned on. */
export const RankPicker = <Value extends string>({
  label,
  options,
  value,
  onChange,
}: Props<Value>) => {
  const toggle = (picked: Value) =>
    onChange(value.includes(picked) ? value.filter((v) => v !== picked) : [...value, picked])

  return (
    <div role="group" aria-label={label} className={classes.root}>
      {options.map((option) => {
        const rank = value.indexOf(option.value) + 1

        return (
          <UnstyledButton
            key={option.value}
            aria-pressed={rank > 0}
            className={classes.button}
            onClick={() => toggle(option.value)}
          >
            {rank > 0 ? <span className={classes.rank}>{rank}</span> : null}
            {option.label}
          </UnstyledButton>
        )
      })}
    </div>
  )
}
