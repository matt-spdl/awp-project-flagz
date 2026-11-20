import express from 'express'
import cors from 'cors'
import { rateLimit } from 'express-rate-limit'
import swaggerUi from 'swagger-ui-express'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import YAML from 'yaml'
import connection from './config/database.js'
import usersRouter from './modules/users/users.routes.js'
import authRouter from './modules/auth/auth.routes.js'
import countriesRouter from './modules/countries/countries.routes.js'
import quizzesRouter from './modules/quizzes/quizzes.routes.js'
import { errorHandler } from './middlewares/error.middleware.js'
import { HttpError } from './utils/http-error.js'
import { sendApiResponse } from './utils/api-response.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const docsPath = path.resolve(__dirname, '../openapi.yaml')
const openApiDocument = YAML.parse(readFileSync(docsPath, 'utf8'))

const app = express()

// Limit the number of requests per IP: 300 / 15 min
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: (req, res, next) => {
    next(new HttpError(429, 'TOO_MANY_REQUESTS', 'Too many requests. Please try again later.'))
  },
})

app.use(cors())
app.use(express.json())
app.use('/api', apiLimiter)

app.use('/api', usersRouter)
app.use('/api', authRouter)
app.use('/api', countriesRouter)
app.use('/api', quizzesRouter)

app.get('/api/health', async (req, res) => {
  let database = 'disconnected'

  try {
    await connection.query('SELECT 1')
    database = 'connected'
  } catch {
    // Health endpoint available when the database is unreachable.
  }

  const status = database === 'connected' ? 200 : 503
  return sendApiResponse(res, {
    status,
    data: {
      status: database === 'connected' ? 'ok' : 'degraded',
      service: 'backend',
      database,
    },
  })
})

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openApiDocument))

app.get('/openapi.json', (req, res) => {
  return res.json(openApiDocument)
})

app.use((req, res, next) => {
  next(new HttpError(404, 'ROUTE_NOT_FOUND', 'Route not found.'))
})

app.use(errorHandler)

export default app
