import { useTranslation } from 'react-i18next'
import { GroupSection } from '@/features/groups/components/GroupSection'
import { ScreenHeading } from '@/features/shell/components/ScreenHeading'
import classes from './GroupsScreen.module.css'

/** Every project and label; they are created only by naming them in a task. */
export const GroupsScreen = () => {
  const { t } = useTranslation()

  return (
    <div className={classes.root}>
      <ScreenHeading title={t('groups.title')} />
      <GroupSection kind="projects" />
      <GroupSection kind="labels" />
    </div>
  )
}
