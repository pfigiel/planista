import { zValidator } from '@hono/zod-validator'
import type { ValidationTargets } from 'hono'
import type { ZodType } from 'zod'

// A failed check answers 400 with what was wrong, the same for every route.
export const validate = <Target extends keyof ValidationTargets, Schema extends ZodType>(
  target: Target,
  schema: Schema,
) =>
  zValidator(target, schema, (result, context) =>
    result.success
      ? undefined
      : context.json({ code: 'INVALID', issues: result.error.issues }, 400),
  )
