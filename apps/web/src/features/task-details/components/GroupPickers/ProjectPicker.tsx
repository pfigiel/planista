import { useSuspenseQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Picker } from '@planista/ui-kit'
import { projectsQuery } from '@/features/groups/api/groups'
import { useCreateGroup } from '@/features/groups/api/use-create-group'
import { ProjectFolder } from '@/features/groups/components/ProjectFolder'

// The option for a task in no project; ids are numbers, so it never meets one.
const none = ''

type Props = {
  projectId: number | null
  labelClassName?: string
  onChange: (projectId: number | null) => void
}

/** One project, chosen or created by typing its name. */
export const ProjectPicker = ({ projectId, labelClassName, onChange }: Props) => {
  const { t } = useTranslation()
  const { data: projects } = useSuspenseQuery(projectsQuery)
  const createProject = useCreateGroup('projects')

  const create = async (name: string) => onChange((await createProject.mutateAsync(name)).id)

  return (
    <Picker
      label={t('tasks.project')}
      options={[
        { value: none, label: t('taskDetails.noProject') },
        ...projects.map((project) => ({
          value: String(project.id),
          label: project.name,
          icon: <ProjectFolder project={project} />,
        })),
      ]}
      value={projectId === null ? none : String(projectId)}
      placeholder={t('taskDetails.noProject')}
      createLabel={(typed) => t('taskDetails.create', { name: typed })}
      classNames={{ label: labelClassName }}
      onChange={(value) => onChange(value === none ? null : Number(value))}
      onCreate={(name) => void create(name)}
    />
  )
}
