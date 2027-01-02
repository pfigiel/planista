import { useMutation, useQueryClient } from '@tanstack/react-query'
import { json, send } from '@/api/requests'
import { todosQuery, type Todo, type TodoFields } from './todos'

const mutationKey = ['todos']

/** Adds, changes, ticks and deletes to-dos, each showing at once and put right by the next fetch. */
export const useTodoActions = () => {
  const queryClient = useQueryClient()

  const shown = (change: (todos: Todo[]) => Todo[]) => {
    // A fetch in flight would otherwise put back what this change replaces.
    void queryClient.cancelQueries(todosQuery)
    queryClient.setQueryData(todosQuery.queryKey, (todos) => (todos ? change(todos) : todos))
  }

  const options = {
    mutationKey,
    onSettled: () =>
      // Only once the last of several quick changes lands, so an earlier answer cannot undo a later one.
      queryClient.isMutating({ mutationKey }) === 1
        ? queryClient.invalidateQueries(todosQuery)
        : undefined,
  }

  const create = useMutation({
    ...options,
    mutationFn: (fields: TodoFields) => send('/api/todos', json('POST', fields)),
  })
  const change = useMutation({
    ...options,
    mutationFn: ({ id, fields }: { id: number; fields: TodoFields }) =>
      send(`/api/todos/${id}`, json('PATCH', fields)),
  })
  const remove = useMutation({
    ...options,
    mutationFn: (id: number) => send(`/api/todos/${id}`, { method: 'DELETE' }),
  })
  const tick = useMutation({
    ...options,
    mutationFn: ({ id, done }: { id: number; done: boolean }) =>
      send(`/api/todos/${id}/done`, { method: done ? 'PUT' : 'DELETE' }),
  })

  return {
    create: (fields: TodoFields) => create.mutate(fields),
    change: (id: number, fields: TodoFields) => {
      shown((todos) => todos.map((todo) => (todo.id === id ? { ...todo, ...fields } : todo)))
      change.mutate({ id, fields })
    },
    remove: (id: number) => {
      shown((todos) => todos.filter((todo) => todo.id !== id))
      remove.mutate(id)
    },
    tick: (id: number, done: boolean) => {
      shown((todos) => todos.map((todo) => (todo.id === id ? { ...todo, doneToday: done } : todo)))
      tick.mutate({ id, done })
    },
  }
}
