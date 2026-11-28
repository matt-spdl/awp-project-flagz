import { HttpError } from '../../utils/http-error.js'
import { sendApiResponse } from '../../utils/api-response.js'
import * as countriesRepository from './countries.repository.js'
import { CONTINENTS, REGIONS } from '../../utils/geography.js'

async function getAll(req, res) {
  const countries = await countriesRepository.getAll(req.user.id)
  return sendApiResponse(res, { data: countries })
}

async function getGeography(req, res) {
  const countries = await countriesRepository.getGeography()

  const continents = CONTINENTS.map((continentName) => {
    const continentCountries = countries.filter((country) => {
      return country.continents !== null && country.continents.includes(continentName)
    })

    return { name: continentName, country_count: continentCountries.length }
  })

  return sendApiResponse(res, { data: { continents, regions: REGIONS } })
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

export { getAll, getGeography, search, getById, getByIso2, create, update, remove }
