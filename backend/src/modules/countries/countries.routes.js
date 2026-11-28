import { Router } from 'express'
import { authenticate } from '../auth/auth.middleware.js'
import { validate } from '../../middlewares/validate.middleware.js'
import { requireAdmin } from '../../middlewares/permission.middleware.js'
import * as countriesController from './countries.controller.js'
import * as countriesSchema from './countries.schema.js'

const router = Router()

router.get('/countries', authenticate, validate(countriesSchema.search), countriesController.search)
router.get('/countries/all', authenticate, countriesController.getAll)
router.get('/countries/geography', authenticate, countriesController.getGeography)
router.get(
  '/countries/iso2/:code',
  authenticate,
  validate(countriesSchema.getByIso2),
  countriesController.getByIso2,
)
router.get(
  '/countries/iso3/:code',
  authenticate,
  validate(countriesSchema.getByIso3),
  countriesController.getByIso3,
)
router.get(
  '/countries/:id',
  authenticate,
  validate(countriesSchema.getById),
  countriesController.getById,
)

// Admin only: create, update and delete countries
router.post(
  '/countries',
  authenticate,
  requireAdmin,
  validate(countriesSchema.create),
  countriesController.create,
)
router.patch(
  '/countries/:id',
  authenticate,
  requireAdmin,
  validate(countriesSchema.update),
  countriesController.update,
)
router.delete(
  '/countries/:id',
  authenticate,
  requireAdmin,
  validate(countriesSchema.remove),
  countriesController.remove,
)

export default router
