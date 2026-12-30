import { useSuspenseQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Select } from '@planista/ui-kit'
import { doneWindows, settingsQuery, type DoneWindow } from '@/features/settings/api/settings'
import { useChangeDoneWindow } from '@/features/settings/api/use-change-done-window'

type Props = {
  /** In the Done column's heading the options are short; in the phone's panel they say more. */
  place: 'column' | 'panel'
  classNames?: { label?: string; input?: string }
}

/** How long finished tasks stay in view: one setting for everyone. */
export const DoneWindowSelect = ({ place, classNames }: Props) => {
  const { t } = useTranslation()
  const { data: settings } = useSuspenseQuery(settingsQuery)
  const changeDoneWindow = useChangeDoneWindow()

  return (
    <Select
      label={t(`filters.doneWindow.${place}.label`)}
      options={doneWindows.map((window) => ({
        value: window,
        label: t(`filters.doneWindow.${place}.${window}`),
      }))}
      value={settings.doneWindow}
      classNames={classNames}
      // Only the options above can come back.
      onChange={(window) => changeDoneWindow.mutate(window as DoneWindow)}
    />
  )
}
