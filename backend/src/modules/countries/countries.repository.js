import { randomUUID } from 'node:crypto'
import connection from '../../config/database.js'

const PUBLIC_FIELDS = `
  c_id AS id, c_name AS name, c_official_name AS official_name,
  c_iso2 AS iso2, c_iso3 AS iso3, c_description_short AS description_short,
  c_description AS description, c_flag_description AS flag_description,
  c_flag_emoji AS flag_emoji, c_flag_url_svg AS flag_url_svg,
  c_region AS region, c_subregion AS subregion, c_continents AS continents,
  c_capitals AS capitals, c_latitude AS latitude, c_longitude AS longitude,
  c_area_km2 AS area_km2, c_landlocked AS landlocked, c_population AS population,
  c_languages AS languages, c_demonyms AS demonyms, c_currencies AS currencies,
  c_timezones AS timezones, c_government_type AS government_type,
  c_memberships AS memberships, c_units AS units,
  c_official_website AS official_website, c_wikipedia_url AS wikipedia_url,
  c_google_maps_url AS google_maps_url,
  c_open_street_maps_url AS open_street_maps_url,
  c_created_at AS created_at, c_updated_at AS updated_at
`

// MySQL returns DECIMAL columns as text ("28.0000000") and BOOLEAN as 1 / 0.
// We convert them so the API always sends real numbers and true / false.
function formatCountry(row) {
  if (!row) return null

  return {
    ...row,
    latitude: row.latitude === null ? null : Number(row.latitude),
    longitude: row.longitude === null ? null : Number(row.longitude),
    area_km2: row.area_km2 === null ? null : Number(row.area_km2),
    landlocked: row.landlocked === null ? null : Boolean(row.landlocked),
  }
}

// Fewer fields: used for the lightweight list of all countries.
const LIST_FIELDS = `
  c_id AS id, c_name AS name, c_official_name AS official_name,
  c_iso2 AS iso2, c_iso3 AS iso3, c_flag_url_svg AS flag_url_svg, c_continents AS continents,
  c_region AS region, c_subregion AS subregion,
  c_capitals AS capitals, c_created_at AS created_at, c_updated_at AS updated_at
`

// All the countries, with "mastered" = has this user found this country?
// LEFT JOIN keeps every country: m.user_id is NULL when the country is not mastered.
async function getAll(userId) {
  const [rows] = await connection.execute(
    `SELECT ${LIST_FIELDS},
       m.user_id IS NOT NULL AS mastered,
       m.created_at AS mastered_at
     FROM countries
     LEFT JOIN user_mastered_countries m
       ON m.country_id = c_id AND m.user_id = ?
     ORDER BY c_name ASC`,
    [userId],
  )

  // MySQL returns 1 / 0: we convert it to true / false
  return rows.map((row) => ({ ...row, mastered: Boolean(row.mastered) }))
}

// Continent, region and subregion of every country (used to build the lists of values)
async function getGeography() {
  const [rows] = await connection.execute(
    `SELECT c_continents AS continents, c_region AS region, c_subregion AS subregion
     FROM countries`,
  )
  return rows
}

async function getById(id) {
  const [rows] = await connection.execute(
    `SELECT ${PUBLIC_FIELDS} FROM countries WHERE c_id = ? LIMIT 1`,
    [id],
  )
  return formatCountry(rows[0])
}

async function getByIso2(iso2) {
  const [rows] = await connection.execute(
    `SELECT ${PUBLIC_FIELDS} FROM countries WHERE c_iso2 = ? LIMIT 1`,
    [iso2],
  )
  return formatCountry(rows[0])
}

async function getByIso3(iso3) {
  const [rows] = await connection.execute(
    `SELECT ${PUBLIC_FIELDS} FROM countries WHERE c_iso3 = ? LIMIT 1`,
    [iso3],
  )
  return formatCountry(rows[0])
}

async function search(filters) {
  const {
    q,
    name,
    iso2,
    iso3,
    region,
    subregion,
    continent,
    landlocked,
    page = 1,
    limit = 10,
  } = filters
  const conditions = []
  const params = []

  if (q) {
    conditions.push('(c_name LIKE ? OR c_official_name LIKE ? OR c_iso2 LIKE ? OR c_iso3 LIKE ?)')
    const term = `%${q}%`
    params.push(term, term, term, term)
  }
  if (name) {
    conditions.push('c_name LIKE ?')
    params.push(`%${name}%`)
  }
  if (iso2) {
    conditions.push('c_iso2 = ?')
    params.push(iso2)
  }
  if (iso3) {
    conditions.push('c_iso3 = ?')
    params.push(iso3)
  }
  if (region) {
    conditions.push('c_region = ?')
    params.push(region)
  }
  if (subregion) {
    conditions.push('c_subregion = ?')
    params.push(subregion)
  }
  if (continent) {
    conditions.push('JSON_CONTAINS(c_continents, JSON_QUOTE(?))')
    params.push(continent)
  }
  if (landlocked !== undefined) {
    conditions.push('c_landlocked = ?')
    params.push(landlocked)
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''
  const offset = (page - 1) * limit
  const [countRows] = await connection.execute(
    `SELECT COUNT(*) AS total FROM countries ${where}`,
    params,
  )
  const [rows] = await connection.execute(
    `SELECT ${PUBLIC_FIELDS} FROM countries ${where} ORDER BY c_name ASC LIMIT ? OFFSET ?`,
    [...params, limit, offset],
  )
  const total = Number(countRows[0].total)
  return { data: rows.map(formatCountry), pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } }
}

// ---------- Admin: create / update / delete ----------

// Name used in the API -> name of the column in the database
const COLUMNS = {
  name: 'c_name',
  official_name: 'c_official_name',
  iso2: 'c_iso2',
  iso3: 'c_iso3',
  description_short: 'c_description_short',
  description: 'c_description',
  flag_description: 'c_flag_description',
  flag_emoji: 'c_flag_emoji',
  flag_url_svg: 'c_flag_url_svg',
  region: 'c_region',
  subregion: 'c_subregion',
  continents: 'c_continents',
  capitals: 'c_capitals',
  latitude: 'c_latitude',
  longitude: 'c_longitude',
  area_km2: 'c_area_km2',
  landlocked: 'c_landlocked',
  population: 'c_population',
  languages: 'c_languages',
  demonyms: 'c_demonyms',
  currencies: 'c_currencies',
  timezones: 'c_timezones',
  government_type: 'c_government_type',
  memberships: 'c_memberships',
  units: 'c_units',
  official_website: 'c_official_website',
  wikipedia_url: 'c_wikipedia_url',
  google_maps_url: 'c_google_maps_url',
  open_street_maps_url: 'c_open_street_maps_url',
}

// Columns stored as JSON: the value must be converted to text with JSON.stringify
const JSON_FIELDS = [
  'continents',
  'capitals',
  'languages',
  'demonyms',
  'currencies',
  'timezones',
  'memberships',
  'units',
]

// Converts a value sent by the API into a value for the database
function toDatabaseValue(field, value) {
  if (value === null) return null
  if (JSON_FIELDS.includes(field)) return JSON.stringify(value)
  return value
}

async function create(country) {
  const id = randomUUID()
  const columns = ['c_id']
  const values = [id]

  for (const field in country) {
    columns.push(COLUMNS[field])
    values.push(toDatabaseValue(field, country[field]))
  }

  // One "?" per value: "VALUES (?, ?, ?)"
  const placeholders = values.map(() => '?').join(', ')

  await connection.execute(
    `INSERT INTO countries (${columns.join(', ')}) VALUES (${placeholders})`,
    values,
  )

  return getById(id)
}

// Only updates the fields that were sent. Returns null if the country does not exist.
async function update(id, changes) {
  const fields = []
  const values = []

  for (const field in changes) {
    fields.push(`${COLUMNS[field]} = ?`)
    values.push(toDatabaseValue(field, changes[field]))
  }

  values.push(id)

  const [result] = await connection.execute(
    `UPDATE countries SET ${fields.join(', ')} WHERE c_id = ?`,
    values,
  )

  if (result.affectedRows === 0) return null
  return getById(id)
}

async function remove(id) {
  const [result] = await connection.execute('DELETE FROM countries WHERE c_id = ?', [id])
  return result.affectedRows > 0
}

export { getAll, getGeography, getById, getByIso2, getByIso3, search, create, update, remove }
