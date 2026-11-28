import { HttpError } from '../utils/http-error.js'

function forbidden() {
  return new HttpError(403, 'FORBIDDEN', 'You do not have permission to perform this action.')
}

function requireAdmin(req, res, next) {
  if (req.user.role !== 'admin') {
    return next(forbidden())
  }

  return next()
}

function requireSelfOrAdmin(req, res, next) {
  const isSelf = req.user.id === req.params.id
  const isAdmin = req.user.role === 'admin'

  if (!isSelf && !isAdmin) {
    return next(forbidden())
  }

  return next()
}

export { requireAdmin, requireSelfOrAdmin }
