import { z } from 'zod'
import * as schema from '../../utils/schema.js'

const code2 = z
  .string()
  .trim()
  .regex(/^[A-Za-z]{2}$/, 'The ISO2 code must have 2 letters (e.g. FR).')
  .transform((value) => value.toUpperCase())
const code3 = z
  .string()
  .trim()
  .regex(/^[A-Za-z]{3}$/, 'The ISO3 code must have 3 letters (e.g. FRA).')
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
//
// Every optional field accepts null to empty it.
// The JSON fields (capitals, languages...) are always replaced completely:
// to change one value, send the whole list / object with the change.

const optionalText = (max) => z.string().trim().min(1).max(max).nullable().optional()
const optionalLongText = z.string().trim().min(1).nullable().optional()
const optionalUrl = z.url().max(500).nullable().optional()

// capitals: [{ name: "Algiers", attributes: { primary: true, ... }, coordinates: { lat, lng } }]
const capital = z
  .object({
    name: z.string().trim().min(1).max(100),
    attributes: z
      .object({
        primary: z.boolean(),
        administrative: z.boolean(),
        constitutional: z.boolean(),
        executive: z.boolean(),
        judicial: z.boolean(),
        legislative: z.boolean(),
      })
      .strict(),
    coordinates: z
      .object({
        lat: z.number().min(-90).max(90),
        lng: z.number().min(-180).max(180),
      })
      .strict(),
  })
  .strict()

// languages: ["Arabic", "French"]
const language = z.string().trim().min(1).max(100)

// demonyms (English only): { f: "Algerian", m: "Algerian" }
const demonyms = z
  .object({
    f: z.string().trim().min(1).max(100),
    m: z.string().trim().min(1).max(100),
  })
  .strict()

// currencies: [{ code: "DZD", name: "Algerian dinar", symbol: "د.ج" }]
const currency = z
  .object({
    code: z
      .string()
      .trim()
      .regex(/^[A-Za-z]{3}$/, 'The currency code must have 3 letters (e.g. EUR).')
      .transform((value) => value.toUpperCase()),
    name: z.string().trim().min(1).max(100),
    symbol: z.string().trim().min(1).max(10),
  })
  .strict()

// timezones: ["UTC", "UTC+01:00", "UTC-05:30"]
const timezone = z
  .string()
  .regex(/^UTC([+-]\d{2}:\d{2})?$/, 'The timezone must look like UTC, UTC+01:00 or UTC-05:30.')

// memberships: all the organisations, true / false for each one
const memberships = z
  .object({
    african_union: z.boolean(),
    arab_league: z.boolean(),
    asean: z.boolean(),
    brics: z.boolean(),
    commonwealth: z.boolean(),
    eu: z.boolean(),
    eurozone: z.boolean(),
    g20: z.boolean(),
    g7: z.boolean(),
    nato: z.boolean(),
    oecd: z.boolean(),
    opec: z.boolean(),
    schengen: z.boolean(),
    un: z.boolean(),
  })
  .strict()

// units: { temperature_scale: "Celsius", measurement_system: "metric" }
const units = z
  .object({
    temperature_scale: z.enum(['Celsius', 'Fahrenheit']),
    measurement_system: z.enum(['metric', 'imperial']),
  })
  .strict()

// All the fields an admin can send (except name, iso2 and iso3, added below)
const countryFields = {
  official_name: optionalText(200),
  description_short: optionalLongText,
  description: optionalLongText,
  flag_description: optionalLongText,
  flag_emoji: optionalText(10),
  flag_url_svg: optionalUrl,
  region: schema.region.nullable().optional(),
  subregion: optionalText(100),
  continents: z.array(schema.continent).min(1).nullable().optional(),
  capitals: z.array(capital).nullable().optional(),
  latitude: z.number().min(-90).max(90).nullable().optional(),
  longitude: z.number().min(-180).max(180).nullable().optional(),
  area_km2: z.number().min(0).nullable().optional(),
  landlocked: z.boolean().nullable().optional(),
  population: z.number().int().min(0).nullable().optional(),
  languages: z.array(language).nullable().optional(),
  demonyms: demonyms.nullable().optional(),
  currencies: z.array(currency).nullable().optional(),
  timezones: z.array(timezone).nullable().optional(),
  government_type: optionalText(150),
  memberships: memberships.nullable().optional(),
  units: units.nullable().optional(),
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
