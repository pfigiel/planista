import { Combobox, PillsInput, UnstyledButton, useCombobox } from '@mantine/core'
import { useState, type ReactNode } from 'react'
import { Icon } from '../Icon'
import { CreateOption, createValue, matchesOf, type Option } from './Picker'
import classes from './Picker.module.css'

export type Props = {
  label: string
  options: Option[]
  value: string[]
  placeholder?: string
  createLabel: (typed: string) => string
  /** The remove button's name for one chosen option, such as "Usuń etykietę Dom". */
  removeLabel: (option: Option) => string
  /** Draws a chosen option, with the button that removes it placed inside. */
  renderValue: (option: Option, removeButton: ReactNode) => ReactNode
  classNames?: { label?: string }
  onChange: (value: string[]) => void
  onCreate: (name: string) => void
}

/** Several choices from a list that narrows as the person types, and can add what they typed. */
export const MultiPicker = ({
  label,
  options,
  value,
  placeholder,
  createLabel,
  removeLabel,
  renderValue,
  classNames,
  onChange,
  onCreate,
}: Props) => {
  const [search, setSearch] = useState('')
  const combobox = useCombobox({ onDropdownClose: () => setSearch('') })
  const typed = search.trim()
  const chosen = value.flatMap((picked) => options.filter((option) => option.value === picked))

  const toggle = (picked: string) =>
    onChange(value.includes(picked) ? value.filter((v) => v !== picked) : [...value, picked])

  const submit = (picked: string) => {
    if (picked === createValue) onCreate(typed)
    else toggle(picked)

    setSearch('')
  }

  return (
    <Combobox
      store={combobox}
      // Kept open while its field scrolls inside the panel around it, rather than hidden as detached.
      hideDetached={false}
      classNames={{ dropdown: classes.dropdown }}
      onOptionSubmit={submit}
    >
      <Combobox.DropdownTarget>
        <PillsInput
          label={label}
          rightSection={<Icon name="chevronDown" />}
          rightSectionPointerEvents="none"
          classNames={{ label: classNames?.label, input: classes.pills }}
          onClick={() => combobox.openDropdown()}
        >
          {chosen.map((option) =>
            renderValue(
              option,
              <UnstyledButton
                key={option.value}
                aria-label={removeLabel(option)}
                title={removeLabel(option)}
                className={classes.remove}
                // Keeps the field focused, so the list stays as it was.
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => toggle(option.value)}
              >
                <Icon name="close" />
              </UnstyledButton>,
            ),
          )}
          <Combobox.EventsTarget>
            <PillsInput.Field
              role="combobox"
              aria-label={label}
              autoComplete="off"
              placeholder={chosen.length === 0 ? placeholder : undefined}
              value={search}
              className={classes.field}
              onChange={(event) => {
                combobox.openDropdown()
                combobox.updateSelectedOptionIndex()
                setSearch(event.currentTarget.value)
              }}
              onFocus={() => combobox.openDropdown()}
              onBlur={() => combobox.closeDropdown()}
              onKeyDown={(event) => {
                const last = value.at(-1)

                if (event.key === 'Backspace' && search === '' && last !== undefined) toggle(last)
              }}
            />
          </Combobox.EventsTarget>
        </PillsInput>
      </Combobox.DropdownTarget>
      <Combobox.Dropdown>
        <Combobox.Options aria-multiselectable>
          {matchesOf(options, typed).map((option) => (
            <Combobox.Option
              key={option.value}
              value={option.value}
              active={value.includes(option.value)}
              className={classes.option}
            >
              <span className={classes.optionLabel}>{option.label}</span>
              {value.includes(option.value) ? <Icon name="check" /> : null}
            </Combobox.Option>
          ))}
          <CreateOption options={options} typed={typed} createLabel={createLabel} />
        </Combobox.Options>
      </Combobox.Dropdown>
    </Combobox>
  )
}
