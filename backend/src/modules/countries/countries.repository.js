import connection from '../../config/database.js'

const PUBLIC_FIELDS = `
  c_id AS id, c_name AS name, c_official_name AS official_name,
  c_iso2 AS iso2, c_iso3 AS iso3, c_description_short AS description_short,
  c_description AS description, c_flag_description AS flag_description,
  c_flag_emoji AS flag_emoji, c_flag_url_svg AS flag_url_svg,
  c_region AS region, c_subregion AS subregion, c_continents AS continents,
  c_capitals AS capitals, c_latitude AS latitude, c_longitude AS longitude,
  c_area_km2 AS area_km2, c_landlocked AS landlocked, c_borders AS borders,
  c_parent_country AS parent_country, c_population AS population,
  c_languages AS languages, c_demonyms AS demonyms, c_currencies AS currencies,
  c_timezones AS timezones, c_government_type AS government_type,
  c_memberships AS memberships, c_units AS units,
  c_official_website AS official_website, c_wikipedia_url AS wikipedia_url,
  c_google_maps_url AS google_maps_url,
  c_open_street_maps_url AS open_street_maps_url,
  c_created_at AS created_at, c_updated_at AS updated_at
`

// Fewer fields: used for the lightweight list of all countries.
const LIST_FIELDS = `
  c_id AS id, c_name AS name, c_official_name AS official_name,
  c_iso2 AS iso2, c_iso3 AS iso3, c_flag_url_svg AS flag_url_svg, c_continents AS continents,
  c_capitals AS capitals, c_created_at AS created_at, c_updated_at AS updated_at
`

async function getAll() {
  const [rows] = await connection.execute(`SELECT ${LIST_FIELDS} FROM countries ORDER BY c_name ASC`)
  return rows
}

async function getById(id) {
  const [rows] = await connection.execute(
    `SELECT ${PUBLIC_FIELDS} FROM countries WHERE c_id = ? LIMIT 1`,
    [id],
  )
  return rows[0] ?? null
}

async function getByIso2(iso2) {
  const [rows] = await connection.execute(
    `SELECT ${PUBLIC_FIELDS} FROM countries WHERE c_iso2 = ? LIMIT 1`,
    [iso2],
  )
  return rows[0] ?? null
}

async function getByIso3(iso3) {
  const [rows] = await connection.execute(
    `SELECT ${PUBLIC_FIELDS} FROM countries WHERE c_iso3 = ? LIMIT 1`,
    [iso3],
  )
  return rows[0] ?? null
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
  return { data: rows, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } }
}

export { getAll, getById, getByIso2, getByIso3, search }
