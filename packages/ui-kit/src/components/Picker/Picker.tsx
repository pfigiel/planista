import { Combobox, InputBase, useCombobox } from '@mantine/core'
import { useState, type ReactNode } from 'react'
import { Icon } from '../Icon'
import classes from './Picker.module.css'

// The value of the option that creates what was typed; no real option is ever empty and spaced.
const create = ' create'

export type Option = { value: string; label: string; icon?: ReactNode }

export type Props = {
  label: string
  options: Option[]
  value: string
  placeholder?: string
  /** Offered beneath the matches while what is typed names no option, such as "Utwórz „Dom”". */
  createLabel: (typed: string) => string
  classNames?: { label?: string }
  onChange: (value: string) => void
  onCreate: (name: string) => void
}

/** One choice from a list that narrows as the person types, and can add what they typed. */
export const Picker = ({
  label,
  options,
  value,
  placeholder,
  createLabel,
  classNames,
  onChange,
  onCreate,
}: Props) => {
  const [search, setSearch] = useState('')
  const combobox = useCombobox({ onDropdownClose: () => setSearch('') })
  const selected = options.find((option) => option.value === value)
  const typed = search.trim()
  const matches = matchesOf(options, typed)

  const submit = (picked: string) => {
    if (picked === create) onCreate(typed)
    else onChange(picked)

    combobox.closeDropdown()
  }

  return (
    <Combobox
      store={combobox}
      // Kept open while its field scrolls inside the panel around it, rather than hidden as detached.
      hideDetached={false}
      classNames={{ dropdown: classes.dropdown }}
      onOptionSubmit={submit}
    >
      <Combobox.Target>
        <InputBase
          role="combobox"
          label={label}
          leftSection={selected?.icon}
          rightSection={<Icon name="chevronDown" />}
          rightSectionPointerEvents="none"
          autoComplete="off"
          placeholder={combobox.dropdownOpened ? selected?.label : placeholder}
          value={combobox.dropdownOpened ? search : (selected?.label ?? '')}
          classNames={{ label: classNames?.label, input: classes.input }}
          onChange={(event) => {
            combobox.openDropdown()
            combobox.updateSelectedOptionIndex()
            setSearch(event.currentTarget.value)
          }}
          onClick={() => combobox.openDropdown()}
          onFocus={() => combobox.openDropdown()}
          onBlur={() => combobox.closeDropdown()}
        />
      </Combobox.Target>
      <Combobox.Dropdown>
        <Combobox.Options>
          {matches.map((option) => (
            <Combobox.Option
              key={option.value}
              value={option.value}
              active={option.value === value}
              className={classes.option}
            >
              {option.icon}
              <span className={classes.optionLabel}>{option.label}</span>
              {option.value === value ? <Icon name="check" /> : null}
            </Combobox.Option>
          ))}
          <CreateOption options={options} typed={typed} createLabel={createLabel} />
        </Combobox.Options>
      </Combobox.Dropdown>
    </Combobox>
  )
}

/** Lower case without diacritics, so "lodz" finds "Łódź". */
const plainOf = (text: string) =>
  text
    .toLocaleLowerCase()
    .replaceAll('ł', 'l')
    .normalize('NFD')
    .replaceAll(/[\u0300-\u036f]/g, '')

export const matchesOf = <Shown extends { label: string }>(options: Shown[], typed: string) =>
  options.filter((option) => plainOf(option.label).includes(plainOf(typed)))

type CreateOptionProps = Pick<Props, 'options' | 'createLabel'> & { typed: string }

/** Shown only while what is typed names no option, case aside. */
export const CreateOption = ({ options, typed, createLabel }: CreateOptionProps) =>
  typed === '' ||
  options.some(
    (option) => option.label.toLocaleLowerCase() === typed.toLocaleLowerCase(),
  ) ? null : (
    <Combobox.Option value={create} className={`${classes.option} ${classes.create}`}>
      <Icon name="plus" />
      <span className={classes.optionLabel}>{createLabel(typed)}</span>
    </Combobox.Option>
  )

export { create as createValue }
