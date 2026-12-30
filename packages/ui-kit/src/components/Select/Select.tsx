import { Select as MantineSelect, NativeSelect } from '@mantine/core'
import { useDesktop } from '../../hooks/use-desktop'
import { Icon } from '../Icon'
import classes from './Select.module.css'

type Option = { value: string; label: string }

export type Props = {
  label: string
  options: Option[]
  value: string
  className?: string
  /** Slots for a call site that lays the field out differently, such as hiding the label. */
  classNames?: { label?: string; input?: string }
  onChange: (value: string) => void
}

/** A dropdown list on a wide screen, and the phone's own picker on a phone. */
export const Select = ({ label, options, value, className, classNames, onChange }: Props) => {
  const desktop = useDesktop()

  if (!desktop)
    return (
      <NativeSelect
        label={label}
        data={options}
        value={value}
        className={className}
        classNames={classNames}
        onChange={(event) => onChange(event.currentTarget.value)}
      />
    )

  return (
    <MantineSelect
      label={label}
      data={options}
      value={value}
      // Every option stands for something, "all" included, so choosing the current one keeps it.
      allowDeselect={false}
      withCheckIcon={false}
      rightSection={<Icon name="chevronDown" />}
      rightSectionPointerEvents="none"
      className={className}
      classNames={{
        label: classNames?.label,
        input: `${classes.input} ${classNames?.input ?? ''}`,
        dropdown: classes.dropdown,
        option: classes.option,
      }}
      onChange={(next) => onChange(next ?? value)}
    />
  )
}
