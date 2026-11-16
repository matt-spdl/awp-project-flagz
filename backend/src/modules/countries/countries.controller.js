import { HttpError } from '../../utils/http-error.js'
import { sendApiResponse } from '../../utils/api-response.js'
import * as countriesRepository from './countries.repository.js'

async function getAll(req, res) {
  const countries = await countriesRepository.getAll()
  return sendApiResponse(res, { data: countries })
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

export { getAll, search, getById, getByIso2, getByIso3 }
