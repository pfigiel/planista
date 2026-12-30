import { z } from 'zod'

export const idOf = z.coerce.number().int().positive()
