import clsx from 'clsx'
import { useTranslation } from 'react-i18next'
import { Icon, NumberField, Select, ToggleGroup } from '@planista/ui-kit'
import { repeatKinds, repeatOf } from '@/features/task-details/utils/repeat-of'
import type { Repeat } from '@/features/tasks/api/tasks'
import { dayOf } from '@/features/tasks/utils/day-of'
import { formatWeekday } from '@/locales/format-weekday'
import classes from './RepeatField.module.css'

// The option for a task that doesn't repeat; kinds are never empty.
const never = ''
const weekdays = [1, 2, 3, 4, 5, 6, 7] as const
const units = ['day', 'week', 'month'] as const

type Props = {
  repeat: Repeat | null
  deadline: string | null
  labelClassName?: string
  /** Saves the schedule, with the deadline it starts from when the task had none. */
  onChange: (repeat: Repeat | null, deadline?: string) => void
}

/** How often a task comes back, and the details its kind of schedule needs. */
export const RepeatField = ({ repeat, deadline, labelClassName, onChange }: Props) => {
  const { t } = useTranslation()

  const choose = (kind: string) => {
    if (kind === never) return onChange(null)

    const start = deadline ?? dayOf(new Date())

    // Only the kinds listed can come back.
    onChange(repeatOf(kind as Repeat['kind'], start), deadline === null ? start : undefined)
  }

  return (
    <div className={classes.root}>
      <Select
        label={t('taskDetails.repeat.label')}
        options={[
          { value: never, label: t('taskDetails.repeat.never') },
          ...repeatKinds.map((kind) => ({ value: kind, label: t(`taskDetails.repeat.${kind}`) })),
        ]}
        value={repeat?.kind ?? never}
        icon={<Icon name="repeat" />}
        classNames={{ label: labelClassName }}
        onChange={choose}
      />
      {repeat?.kind === 'weekly' ? (
        <div className={classes.details}>
          <ToggleGroup
            label={t('taskDetails.repeat.weekdays')}
            options={weekdays.map((weekday) => ({
              value: String(weekday),
              // Two letters, as Polish calendars shorten them, to fit seven buttons in a narrow field.
              text: t(`taskDetails.repeat.weekdayAbbreviations.${weekday}`),
              label: formatWeekday(weekday, 'long'),
            }))}
            value={repeat.weekdays.map(String)}
            onChange={(picked) => onChange({ ...repeat, weekdays: picked.map(Number) })}
          />
        </div>
      ) : null}
      {repeat?.kind === 'monthly' ? (
        <div className={clsx(classes.details, classes.line)}>
          <NumberField
            label={t('taskDetails.repeat.day')}
            value={repeat.day}
            min={1}
            max={31}
            onChange={(day) => onChange({ ...repeat, day })}
          />
          {t('taskDetails.repeat.ofMonth')}
        </div>
      ) : null}
      {repeat?.kind === 'interval' ? (
        <div className={clsx(classes.details, classes.line)}>
          {t('taskDetails.repeat.every')}
          <NumberField
            label={t('taskDetails.repeat.count')}
            value={repeat.every}
            min={1}
            max={99}
            onChange={(every) => onChange({ ...repeat, every })}
          />
          <Select
            label={t('taskDetails.repeat.unit')}
            options={units.map((unit) => ({
              value: unit,
              label: t(`taskDetails.repeat.units.${unit}`, { count: repeat.every }),
            }))}
            value={repeat.unit}
            className={classes.unit}
            classNames={{ label: labelClassName }}
            // Only the units listed can come back.
            onChange={(unit) => onChange({ ...repeat, unit: unit as (typeof units)[number] })}
          />
        </div>
      ) : null}
    </div>
  )
}
