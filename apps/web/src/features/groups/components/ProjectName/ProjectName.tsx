import clsx from 'clsx'
import { useTranslation } from 'react-i18next'
import { Icon } from '@planista/ui-kit'
import type { Group } from '@/features/groups/api/groups'
import classes from './ProjectName.module.css'

type Props = {
  project: Group
}

export const ProjectName = ({ project }: Props) => {
  const { t } = useTranslation()

  return (
    <span className={classes.root}>
      <span
        role="img"
        aria-label={t('tasks.project')}
        className={clsx(classes.folder, classes[`colour${project.colour}`])}
      >
        <Icon name="folder" />
      </span>
      {project.name}
    </span>
  )
}
