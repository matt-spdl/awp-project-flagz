import { HttpError } from '../../utils/http-error.js'
import { sendApiResponse } from '../../utils/api-response.js'
import * as countriesRepository from './countries.repository.js'

// Sorts a list of objects by their "name" (alphabetical order)
function sortByName(items) {
  return items.sort((a, b) => a.name.localeCompare(b.name))
}

// Builds the list of continents with the countries of each continent.
// A country can be in 2 continents (e.g. Russia: Europe and Asia): it is then in both lists.
function groupByContinent(countries) {
  const continents = {}

  for (const country of countries) {
    for (const continentName of country.continents ?? []) {
      if (!continents[continentName]) {
        continents[continentName] = {
          name: continentName,
          country_count: 0,
          mastered_count: 0,
          country_ids: [],
        }
      }

      const continent = continents[continentName]
      continent.country_count++
      if (country.mastered) continent.mastered_count++
      continent.country_ids.push(country.id)
    }
  }

  return sortByName(Object.values(continents))
}

// GET /countries/all : every country (light version) + the list of continents
async function getAll(req, res) {
  const countries = await countriesRepository.getAll(req.user.id)

  return sendApiResponse(res, {
    data: {
      countries,
      continents: groupByContinent(countries),
    },
  })
}

// GET /countries/geography : every continent, region and subregion that exists,
// with the number of countries. Used for the drop-down lists (quiz setup, admin...).
async function getGeography(req, res) {
  const rows = await countriesRepository.getGeography()

  const continents = {}
  const regions = {}

  for (const row of rows) {
    // Continents (a country can be in several continents)
    for (const continentName of row.continents ?? []) {
      if (!continents[continentName]) {
        continents[continentName] = { name: continentName, country_count: 0 }
      }
      continents[continentName].country_count++
    }

    // Regions and their subregions
    if (!row.region) continue

    if (!regions[row.region]) {
      regions[row.region] = { name: row.region, country_count: 0, subregions: {} }
    }
    const region = regions[row.region]
    region.country_count++

    if (row.subregion) {
      if (!region.subregions[row.subregion]) {
        region.subregions[row.subregion] = { name: row.subregion, country_count: 0 }
      }
      region.subregions[row.subregion].country_count++
    }
  }

  // Objects -> sorted lists
  const regionList = Object.values(regions).map((region) => ({
    ...region,
    subregions: sortByName(Object.values(region.subregions)),
  }))

  return sendApiResponse(res, {
    data: {
      continents: sortByName(Object.values(continents)),
      regions: sortByName(regionList),
    },
  })
}

async function search(req, res) {
  const result = await countriesRepository.search(req.validated.query)
  return sendApiResponse(res, { data: result.data, meta: result.pagination })
}

async function getById(req, res) {
  const country = await countriesRepository.getById(req.validated.params.id)
  if (!country)
    throw new HttpError(404, 'COUNTRY_NOT_FOUND', 'The requested country was not found.')
  return sendApiResponse(res, { data: country })
}

async function getByIso2(req, res) {
  const country = await countriesRepository.getByIso2(req.validated.params.code)
  if (!country)
    throw new HttpError(404, 'COUNTRY_NOT_FOUND', 'The requested country was not found.')
  return sendApiResponse(res, { data: country })
}

async function getByIso3(req, res) {
  const country = await countriesRepository.getByIso3(req.validated.params.code)
  if (!country)
    throw new HttpError(404, 'COUNTRY_NOT_FOUND', 'The requested country was not found.')
  return sendApiResponse(res, { data: country })
}

// ---------- Admin only ----------

async function create(req, res) {
  const country = await countriesRepository.create(req.validated.body)
  return sendApiResponse(res, { status: 201, data: country })
}

async function update(req, res) {
  const country = await countriesRepository.update(req.validated.params.id, req.validated.body)
  if (!country)
    throw new HttpError(404, 'COUNTRY_NOT_FOUND', 'The requested country was not found.')
  return sendApiResponse(res, { data: country })
}

async function remove(req, res) {
  const { id } = req.validated.params
  const deleted = await countriesRepository.remove(id)
  if (!deleted)
    throw new HttpError(404, 'COUNTRY_NOT_FOUND', 'The requested country was not found.')
  return sendApiResponse(res, { data: { id, deleted: true } })
}

export { getAll, getGeography, search, getById, getByIso2, getByIso3, create, update, remove }
