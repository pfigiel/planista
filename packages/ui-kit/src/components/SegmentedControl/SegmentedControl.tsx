import { SegmentedControl as MantineSegmentedControl } from '@mantine/core'
import classes from './SegmentedControl.module.css'

type Option<Value extends string> = { value: Value; label: string }

export type Props<Value extends string> = {
  label: string
  options: Option<Value>[]
  value: Value
  className?: string
  onChange: (value: Value) => void
}

/** A choice of one among a few, every option in view. */
export const SegmentedControl = <Value extends string>({
  label,
  options,
  value,
  className,
  onChange,
}: Props<Value>) => (
  <MantineSegmentedControl
    aria-label={label}
    className={className}
    data={options}
    value={value}
    fullWidth
    classNames={{
      root: classes.root,
      indicator: classes.indicator,
      label: classes.label,
      control: classes.control,
    }}
    // Mantine's values are strings; only the options given can come back.
    onChange={(next) => onChange(next as Value)}
  />
)
