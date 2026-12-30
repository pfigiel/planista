import { expect, type APIResponse, type Page } from '@playwright/test'

// The body of a response that must have succeeded with this status.
export const bodyOf = async <Body>(response: APIResponse, status = 200) => {
  expect(response.status(), await response.text()).toBe(status)

  return (status === 204 ? undefined : await response.json()) as Body
}

type Task = {
  id: number
  parentId: number | null
  title: string
  description: string
  status: string
  priority: string
  assigneeId: string | null
  deadline: string | null
  projectId: number | null
  labelIds: number[]
  repeat: unknown
  finishedAt: string | null
  commentCount: number
}

export const createTask = async (page: Page, data: Record<string, unknown> = {}) =>
  bodyOf<Task>(
    await page.request.post('/api/tasks', { data: { title: 'Wynieść śmieci', ...data } }),
    201,
  )

export const patchTask = async (page: Page, id: number, data: Record<string, unknown>) =>
  bodyOf<Task>(await page.request.patch(`/api/tasks/${id}`, { data }))

export const taskOf = async (page: Page, id: number) =>
  bodyOf<Task>(await page.request.get(`/api/tasks/${id}`))

export const unique = (name: string) => `${name} ${crypto.randomUUID().slice(0, 8)}`

export const createGroup = async (page: Page, kind: 'projects' | 'labels', name: string) =>
  bodyOf<{ id: number; name: string }>(
    await page.request.post(`/api/${kind}`, { data: { name: unique(name) } }),
    201,
  )

const pad = (value: number) => String(value).padStart(2, '0')

/** A day this many days from today where the browser is, as YYYY-MM-DD. */
export const dayFromToday = (days: number) => {
  const day = new Date()
  day.setDate(day.getDate() + days)

  return `${day.getFullYear()}-${pad(day.getMonth() + 1)}-${pad(day.getDate())}`
}

/** A day as a card shows it, such as "pon. 28 gru". */
export const shownDay = (day: string) =>
  new Intl.DateTimeFormat('pl', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  })
    .formatToParts(new Date(`${day}T00:00:00Z`))
    .filter((part) => part.type !== 'literal')
    .map((part) => part.value)
    .join(' ')
