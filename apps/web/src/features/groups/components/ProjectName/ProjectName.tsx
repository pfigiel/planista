import type { Group } from '@/features/groups/api/groups'
import { ProjectFolder } from '@/features/groups/components/ProjectFolder'
import classes from './ProjectName.module.css'

type Props = {
  project: Group
}

export const ProjectName = ({ project }: Props) => (
  <span className={classes.root}>
    <ProjectFolder project={project} />
    {project.name}
  </span>
)
