import { z } from 'zod'
import * as schema from '../../utils/schema.js'

// Values of the "c_region" column in the countries table
const REGIONS = ['Africa', 'Americas', 'Antarctic', 'Asia', 'Europe', 'Oceania']

const create = z.object({
  body: z
    .object({
      question_count: z.literal([5, 10, 20, 30]).default(10),
      // Not provided = all regions
      regions: z.array(z.enum(REGIONS)).min(1).optional(),
      focus_undiscovered: z.boolean().default(false),
    })
    .strict(),
})

const search = z.object({
  query: schema.pagination.extend({
    status: z.enum(['in_progress', 'completed']).optional(),
  }),
})

const getById = z.object({
  params: z.object({ id: schema.uuid }),
})

const answer = z.object({
  params: z.object({ id: schema.uuid }),
  body: z
    .object({
      question_index: z.number().int().min(0),
      choice_id: z.string().min(1),
    })
    .strict(),
})

export { REGIONS, create, search, getById, answer }
