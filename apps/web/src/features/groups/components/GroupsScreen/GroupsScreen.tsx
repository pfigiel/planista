import { useTranslation } from 'react-i18next'
import { ScreenHeading } from '@/features/shell/components/ScreenHeading'

export const GroupsScreen = () => {
  const { t } = useTranslation()

  return <ScreenHeading title={t('groups.title')} />
}
