import { Combobox, UnstyledButton, useCombobox } from '@mantine/core'
import clsx from 'clsx'
import { useState } from 'react'
import { Icon } from '../Icon'
import { matchesOf } from './Picker'
import classes from './Picker.module.css'

type Option = {
  value: string
  label: string
  /** A short tag after the label, such as the status of a task. */
  detail?: string
}

export type Props = {
  label: string
  /** What the button shows: the chosen option, or a prompt to choose one. */
  shown: { label: string; detail?: string } | undefined
  prompt: string
  options: Option[]
  searchLabel: string
  nothingFound: string
  invalid?: boolean
  className?: string
  onChange: (value: string) => void
}

/** A button opening a searchable list, for choosing among more options than a dropdown holds. */
export const SearchPicker = ({
  label,
  shown,
  prompt,
  options,
  searchLabel,
  nothingFound,
  invalid = false,
  className,
  onChange,
}: Props) => {
  const [search, setSearch] = useState('')
  const combobox = useCombobox({
    onDropdownClose: () => setSearch(''),
    onDropdownOpen: () => combobox.focusSearchInput(),
  })
  const matches = matchesOf(options, search.trim())

  const submit = (value: string) => {
    onChange(value)
    combobox.closeDropdown()
  }

  return (
    <Combobox
      store={combobox}
      hideDetached={false}
      classNames={{ dropdown: classes.dropdown }}
      onOptionSubmit={submit}
    >
      <Combobox.Target>
        <UnstyledButton
          aria-label={shown === undefined ? label : `${label}: ${shown.label}`}
          aria-haspopup="listbox"
          aria-expanded={combobox.dropdownOpened}
          data-invalid={invalid || undefined}
          className={clsx(classes.trigger, className)}
          onClick={() => combobox.toggleDropdown()}
        >
          <span className={clsx(classes.triggerLabel, shown === undefined && classes.prompt)}>
            {shown?.label ?? prompt}
          </span>
          {shown?.detail === undefined ? null : (
            <span className={classes.detail}>{shown.detail}</span>
          )}
          <Icon name="chevronDown" className={classes.chevron} />
        </UnstyledButton>
      </Combobox.Target>
      <Combobox.Dropdown>
        <Combobox.Search
          aria-label={searchLabel}
          placeholder={searchLabel}
          value={search}
          className={classes.search}
          onChange={(event) => setSearch(event.currentTarget.value)}
        />
        <Combobox.Options aria-label={label} className={classes.scroll}>
          {matches.length === 0 ? (
            <Combobox.Empty className={classes.empty}>{nothingFound}</Combobox.Empty>
          ) : (
            matches.map((option) => (
              <Combobox.Option key={option.value} value={option.value} className={classes.option}>
                <span className={classes.optionLabel}>{option.label}</span>
                {option.detail === undefined ? null : (
                  <span className={classes.detail}>{option.detail}</span>
                )}
              </Combobox.Option>
            ))
          )}
        </Combobox.Options>
      </Combobox.Dropdown>
    </Combobox>
  )
}
