import { useTranslation } from 'react-i18next'
import { Heading } from '@planista/ui-kit'

export const BoardScreen = () => {
  const { t } = useTranslation()

  return <Heading order={1}>{t('board.title')}</Heading>
}
