import connection from '../../config/database.js'

const PUBLIC_FIELDS = `
  c_id, c_api_uuid, c_name, c_official_name, c_iso2, c_iso3,
  c_description_short, c_description, c_flag_description, c_flag_emoji,
  c_flag_url_svg, c_region, c_subregion, c_continents, c_capitals, c_latitude,
  c_longitude, c_area_km2, c_landlocked, c_borders, c_parent_country,
  c_population, c_languages, c_demonyms, c_currencies, c_timezones,
  c_government_type, c_memberships, c_units, c_official_website,
  c_wikipedia_url, c_google_maps_url, c_open_street_maps_url,
  c_created_at, c_updated_at
`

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

export { getById, getByIso2, getByIso3, search }
