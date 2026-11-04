import { z } from 'zod'
import * as schema from '../../utils/schema.js'

const code2 = z
  .string()
  .trim()
  .length(2)
  .transform((value) => value.toUpperCase())
const code3 = z
  .string()
  .trim()
  .length(3)
  .transform((value) => value.toUpperCase())

const search = z.object({
  query: schema.pagination.extend({
    q: z.string().trim().min(1).max(100).optional(),
    name: z.string().trim().min(1).max(100).optional(),
    iso2: code2.optional(),
    iso3: code3.optional(),
    region: z.string().trim().min(1).max(50).optional(),
    subregion: z.string().trim().min(1).max(100).optional(),
    continent: z.string().trim().min(1).max(100).optional(),
    landlocked: z
      .enum(['true', 'false'])
      .transform((value) => value === 'true')
      .optional(),
  }),
})

const getById = z.object({ params: z.object({ id: schema.uuid }) })
const getByIso2 = z.object({ params: z.object({ code: code2 }) })
const getByIso3 = z.object({ params: z.object({ code: code3 }) })

export { search, getById, getByIso2, getByIso3 }
