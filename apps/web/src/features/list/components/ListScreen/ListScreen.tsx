import { useTranslation } from 'react-i18next'
import { Heading } from '@planista/ui-kit'

export const ListScreen = () => {
  const { t } = useTranslation()

  return <Heading order={1}>{t('list.title')}</Heading>
}
