import { useSuspenseQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Select } from '@planista/ui-kit'
import { doneWindows, settingsQuery, type DoneWindow } from '@/features/settings/api/settings'
import { useChangeDoneWindow } from '@/features/settings/api/use-change-done-window'
import classes from './DoneWindowSelect.module.css'

type Props = {
  /** Beside Done in the board or the list it is a quiet link with short options; in the phone's
   * panel it is a field like the filters, whose look the panel passes in. */
  place: 'column' | 'list' | 'panel'
  classNames?: { label?: string; input?: string }
}

/** How long finished tasks stay in view: one setting for everyone. */
export const DoneWindowSelect = ({ place, classNames }: Props) => {
  const { t } = useTranslation()
  const { data: settings } = useSuspenseQuery(settingsQuery)
  const changeDoneWindow = useChangeDoneWindow()
  const inPanel = place === 'panel'

  return (
    <Select
      label={t(`filters.doneWindow.label.${place}`)}
      options={doneWindows.map((window) => ({
        value: window,
        label: t(`filters.doneWindow.${inPanel ? 'long' : 'short'}.${window}`),
      }))}
      value={settings.doneWindow}
      classNames={inPanel ? classNames : { label: classes.hiddenLabel, input: classes.quiet }}
      // Only the options above can come back.
      onChange={(window) => changeDoneWindow.mutate(window as DoneWindow)}
    />
  )
}
