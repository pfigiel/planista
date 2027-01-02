import { Hono } from 'hono'
import { auth } from './auth'
import { comments } from './comments'
import { labels, projects } from './groups'
import { health } from './health'
import { links } from './links'
import { people } from './people'
import { settings } from './settings'
import { tasks } from './tasks'
import { todos } from './todos'

// A task, person, project or label named in a request that does not exist.
const foreignKeyViolation = '23503'

export const app = new Hono()
  .basePath('/api')
  .route('/auth', auth)
  .route('/health', health)
  .route('/people', people)
  .route('/settings', settings)
  .route('/projects', projects)
  .route('/labels', labels)
  .route('/tasks', tasks)
  .route('/tasks/:taskId/comments', comments)
  .route('/tasks/:taskId/links', links)
  .route('/todos', todos)
  .onError((error, context) => {
    const code = (error.cause as { code?: unknown } | undefined)?.code

    if (code === foreignKeyViolation) return context.json({ code: 'UNKNOWN_REFERENCE' }, 400)

    console.error(error)

    return context.json({ code: 'INTERNAL' }, 500)
  })
