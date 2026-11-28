import { HttpError } from '../utils/http-error.js'
import { sendApiResponse } from '../utils/api-response.js'

function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error)
  }

  let status = 500
  let code = 'INTERNAL_SERVER_ERROR'
  let message = 'Something went wrong. Please try again later.'
  let details = []

  if (error instanceof HttpError) {
    status = error.status
    code = error.code
    message = error.message
    details = error.details
  } else if (error.code === 'ER_DUP_ENTRY') {
    status = 409
    code = 'DUPLICATE_ENTRY'
    message = 'This value is already in use.'
  } else if (error.type === 'entity.parse.failed') {
    status = 400
    code = 'INVALID_JSON'
    message = 'The request body contains invalid JSON.'
  } else if (error.type === 'entity.too.large') {
    status = 413
    code = 'PAYLOAD_TOO_LARGE'
    message = 'The request body is too large.'
  } else {
    console.error(error)
  }

  return sendApiResponse(res, {
    status,
    data: null,
    meta: null,
    error: {
      code,
      message,
      details: Array.isArray(details) ? details : [],
    },
  })
}

export { errorHandler }
