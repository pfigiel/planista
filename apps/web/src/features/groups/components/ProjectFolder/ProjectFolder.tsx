import clsx from 'clsx'
import { useTranslation } from 'react-i18next'
import { Icon } from '@planista/ui-kit'
import type { Group } from '@/features/groups/api/groups'
import classes from './ProjectFolder.module.css'

type Props = {
  project: Group
}

/** The folder icon in the project's colour. */
export const ProjectFolder = ({ project }: Props) => {
  const { t } = useTranslation()

  return (
    <span
      role="img"
      aria-label={t('tasks.project')}
      className={clsx(classes.root, classes[`colour${project.colour}`])}
    >
      <Icon name="folder" />
    </span>
  )
}
