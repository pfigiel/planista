import { useSuspenseQuery } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { MultiPicker } from '@planista/ui-kit'
import { labelsQuery } from '@/features/groups/api/groups'
import { useCreateGroup } from '@/features/groups/api/use-create-group'
import { LabelChip } from '@/features/groups/components/LabelChip'
import classes from './GroupPickers.module.css'

type Props = {
  labelIds: number[]
  labelClassName?: string
  onChange: (labelIds: number[]) => void
}

/** Any number of labels, chosen or created by typing a name. */
export const LabelPicker = ({ labelIds, labelClassName, onChange }: Props) => {
  const { t } = useTranslation()
  const { data: labels } = useSuspenseQuery(labelsQuery)
  const createLabel = useCreateGroup('labels')

  const create = async (name: string) =>
    onChange([...labelIds, (await createLabel.mutateAsync(name)).id])

  const chipOf = (option: { value: string }, removeButton: ReactNode) => {
    const label = labels.find(({ id }) => String(id) === option.value)

    return label === undefined ? null : (
      <LabelChip key={label.id} label={label} className={classes.chip} action={removeButton} />
    )
  }

  return (
    <MultiPicker
      label={t('taskDetails.labels')}
      options={labels.map((label) => ({ value: String(label.id), label: label.name }))}
      value={labelIds.map(String)}
      placeholder={t('taskDetails.addLabels')}
      createLabel={(typed) => t('taskDetails.create', { name: typed })}
      removeLabel={(option) => t('taskDetails.removeLabel', { name: option.label })}
      renderValue={chipOf}
      classNames={{ label: labelClassName }}
      onChange={(value) => onChange(value.map(Number))}
      onCreate={(name) => void create(name)}
    />
  )
}
