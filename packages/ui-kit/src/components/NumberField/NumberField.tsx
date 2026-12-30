import { NumberInput } from '@mantine/core'
import classes from './NumberField.module.css'

export type Props = {
  label: string
  value: number
  min: number
  max: number
  onChange: (value: number) => void
}

/** A whole number typed in a short field, kept between its bounds. */
export const NumberField = ({ label, value, min, max, onChange }: Props) => (
  <NumberInput
    aria-label={label}
    value={value}
    min={min}
    max={max}
    clampBehavior="strict"
    allowDecimal={false}
    allowNegative={false}
    hideControls
    classNames={{ input: classes.input }}
    onChange={(next) => {
      if (typeof next === 'number') onChange(next)
    }}
  />
)
