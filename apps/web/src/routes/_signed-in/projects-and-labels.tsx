import { createFileRoute } from '@tanstack/react-router'
import { labelsQuery, projectsQuery } from '@/features/groups/api/groups'
import { GroupsScreen } from '@/features/groups/components/GroupsScreen'

export const Route = createFileRoute('/_signed-in/projects-and-labels')({
  loader: ({ context: { queryClient } }) =>
    Promise.all([
      queryClient.ensureQueryData(projectsQuery),
      queryClient.ensureQueryData(labelsQuery),
    ]),
  component: GroupsScreen,
})
