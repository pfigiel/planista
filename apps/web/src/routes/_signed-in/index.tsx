import { createFileRoute } from '@tanstack/react-router'
import { BoardScreen } from '@/features/board/components/BoardScreen'
import { labelsQuery, projectsQuery } from '@/features/groups/api/groups'
import { peopleQuery } from '@/features/people/api/people'
import { settingsQuery } from '@/features/settings/api/settings'
import { tasksQuery } from '@/features/tasks/api/tasks'

export const Route = createFileRoute('/_signed-in/')({
  loader: ({ context: { queryClient } }) =>
    Promise.all([
      queryClient.ensureQueryData(tasksQuery),
      queryClient.ensureQueryData(peopleQuery),
      queryClient.ensureQueryData(projectsQuery),
      queryClient.ensureQueryData(labelsQuery),
      queryClient.ensureQueryData(settingsQuery),
    ]),
  component: BoardScreen,
})
