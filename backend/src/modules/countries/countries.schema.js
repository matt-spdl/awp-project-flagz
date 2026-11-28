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
    continent: schema.continent.optional(),
    landlocked: z
      .enum(['true', 'false'])
      .transform((value) => value === 'true')
      .optional(),
  }),
})

const getById = z.object({ params: z.object({ id: schema.uuid }) })
const getByIso2 = z.object({ params: z.object({ code: code2 }) })
const getByIso3 = z.object({ params: z.object({ code: code3 }) })

// ---------- Admin: create / update / delete ----------

// Text that can be removed by sending null
const optionalText = (max) => z.string().trim().min(1).max(max).nullable().optional()
const optionalUrl = z.url().max(500).nullable().optional()
// Any JSON value (object, array...) for the columns stored as JSON in the database
const optionalJson = z.json().nullable().optional()
const optionalStringList = z.array(z.string().trim().min(1)).nullable().optional()

// All the fields an admin can send (except name, iso2 and iso3, added below)
const countryFields = {
  official_name: optionalText(200),
  description_short: z.string().trim().nullable().optional(),
  description: z.string().trim().nullable().optional(),
  flag_description: z.string().trim().nullable().optional(),
  flag_emoji: optionalText(10),
  flag_url_svg: optionalUrl,
  region: schema.region.nullable().optional(),
  subregion: optionalText(100),
  continents: z.array(schema.continent).min(1).nullable().optional(),
  capitals: optionalJson,
  latitude: z.number().min(-90).max(90).nullable().optional(),
  longitude: z.number().min(-180).max(180).nullable().optional(),
  area_km2: z.number().min(0).nullable().optional(),
  landlocked: z.boolean().nullable().optional(),
  borders: optionalStringList,
  parent_country: optionalJson,
  population: z.number().int().min(0).nullable().optional(),
  languages: optionalJson,
  demonyms: optionalJson,
  currencies: optionalJson,
  timezones: optionalStringList,
  government_type: optionalText(150),
  memberships: optionalJson,
  units: optionalJson,
  official_website: optionalUrl,
  wikipedia_url: optionalUrl,
  google_maps_url: optionalUrl,
  open_street_maps_url: optionalUrl,
}

const create = z.object({
  body: z
    .object({
      name: z.string().trim().min(1).max(100),
      iso2: code2,
      iso3: code3,
      ...countryFields,
    })
    .strict(),
})

const update = z.object({
  params: z.object({ id: schema.uuid }),
  body: z
    .object({
      name: z.string().trim().min(1).max(100).optional(),
      iso2: code2.optional(),
      iso3: code3.optional(),
      ...countryFields,
    })
    .strict()
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field must be provided for update.',
    }),
})

const remove = z.object({ params: z.object({ id: schema.uuid }) })

export { search, getById, getByIso2, getByIso3, create, update, remove }
