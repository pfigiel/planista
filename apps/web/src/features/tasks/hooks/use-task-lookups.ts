import { useSuspenseQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { labelsQuery, projectsQuery } from '@/features/groups/api/groups'
import { peopleQuery } from '@/features/people/api/people'
import { tasksQuery, type Task } from '@/features/tasks/api/tasks'

/** What a card or a row looks up beyond its own task: names, colours, the parent and the subtasks. */
export const useTaskLookups = () => {
  const { data: tasks } = useSuspenseQuery(tasksQuery)
  const { data: people } = useSuspenseQuery(peopleQuery)
  const { data: projects } = useSuspenseQuery(projectsQuery)
  const { data: labels } = useSuspenseQuery(labelsQuery)

  return useMemo(() => {
    const subtasks = new Map<number, Task[]>()

    for (const task of tasks)
      if (task.parentId !== null)
        subtasks.set(task.parentId, [...(subtasks.get(task.parentId) ?? []), task])

    return {
      tasks: new Map(tasks.map((task) => [task.id, task])),
      subtasks,
      people: new Map(people.map((person) => [person.id, person])),
      projects: new Map(projects.map((project) => [project.id, project])),
      // In the order of the labels page, alphabetical, so every card lists them alike.
      labels,
    }
  }, [tasks, people, projects, labels])
}

export type TaskLookups = ReturnType<typeof useTaskLookups>
