import { Router } from 'express'
import { authenticate } from '../auth/auth.middleware.js'
import { validate } from '../../middlewares/validate.middleware.js'
import * as quizzesController from './quizzes.controller.js'
import * as quizzesSchema from './quizzes.schema.js'

const router = Router()

router.post('/quizzes', authenticate, validate(quizzesSchema.create), quizzesController.create)

router.post(
  '/quizzes/:id/replay',
  authenticate,
  validate(quizzesSchema.getById),
  quizzesController.replay,
)

router.get('/quizzes', authenticate, validate(quizzesSchema.search), quizzesController.search)

router.get('/quizzes/:id', authenticate, validate(quizzesSchema.getById), quizzesController.getById)

router.post(
  '/quizzes/:id/answers',
  authenticate,
  validate(quizzesSchema.answer),
  quizzesController.answer,
)

export default router
