import { HttpError } from '../utils/http-error.js'

function validate(schema) {
  return (req, res, next) => {
    const body = req.body ?? {}

    const result = schema.safeParse({
      params: req.params,
      body,
      query: req.query,
    })

    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.') || 'request',
        code: issue.code,
        message: issue.message,
      }))

      return next(
        new HttpError(400, 'VALIDATION_ERROR', 'Please correct the highlighted fields.', details),
      )
    }

    req.validated = result.data
    return next()
  }
}

export { validate }
