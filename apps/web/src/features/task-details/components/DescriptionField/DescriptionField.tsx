import { useTranslation } from 'react-i18next'
import { Textarea } from '@planista/ui-kit'
import classes from './DescriptionField.module.css'

type Props = {
  value: string
  onChange: (value: string) => void
  /** Where a saved task sends what was typed. */
  onBlur?: () => void
}

export const DescriptionField = ({ value, onChange, onBlur }: Props) => {
  const { t } = useTranslation()

  return (
    <section className={classes.root}>
      <h3 className={classes.heading}>{t('taskDetails.description')}</h3>
      <Textarea
        label={t('taskDetails.description')}
        hiddenLabel
        placeholder={t('taskDetails.descriptionPlaceholder')}
        value={value}
        classNames={{ input: classes.input }}
        onChange={onChange}
        onBlur={onBlur}
      />
    </section>
  )
}
