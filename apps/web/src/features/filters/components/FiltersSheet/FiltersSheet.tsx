import { useTranslation } from 'react-i18next'
import { Button, Checkbox, LinkButton, Sheet } from '@planista/ui-kit'
import { DoneWindowSelect } from '@/features/filters/components/DoneWindowSelect'
import { FilterSelects } from '@/features/filters/components/FilterSelects'
import { SortControl } from '@/features/filters/components/SortControl'
import { useFilters } from '@/features/filters/contexts/filters-context'
import classes from './FiltersSheet.module.css'

type Props = {
  opened: boolean
  onClose: () => void
}

/** Every filter and setting of the views, in one panel on a phone; each applies as it changes. */
export const FiltersSheet = ({ opened, onClose }: Props) => {
  const { t } = useTranslation()
  const { activeCount, clear, showSubtasks, setShowSubtasks } = useFilters()
  const fieldClassNames = { label: classes.label }

  return (
    <Sheet
      opened={opened}
      title={t('filters.title')}
      closeLabel={t('shell.close')}
      onClose={onClose}
    >
      <FilterSelects classNames={fieldClassNames} />
      <DoneWindowSelect place="panel" classNames={{ ...fieldClassNames, input: classes.input }} />
      <SortControl />
      <Checkbox
        label={t('filters.showSubtasks')}
        checked={showSubtasks}
        onChange={setShowSubtasks}
      />
      {activeCount > 0 ? <LinkButton onClick={clear}>{t('filters.clear')}</LinkButton> : null}
      <Button className={classes.done} onClick={onClose}>
        {t('filters.showTasks')}
      </Button>
    </Sheet>
  )
}
