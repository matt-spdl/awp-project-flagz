import * as usersRepository from '../modules/users/users.repository.js'
import { HttpError } from '../utils/http-error.js'

// Loads the user who sent the request (from the id stored in the JWT).
// Throws a 401 error if this user does not exist anymore.
async function getCurrentUser(req) {
  const user = await usersRepository.getById(req.user.id)

  if (!user) {
    throw new HttpError(
      401,
      'UNAUTHENTICATED',
      'Your session is no longer valid. Please sign in again.',
    )
  }

  return user
}

function forbidden() {
  return new HttpError(403, 'FORBIDDEN', 'You do not have permission to perform this action.')
}

// Only checks that the user exists, and makes it available in req.currentUser.
async function loadCurrentUser(req, res, next) {
  try {
    req.currentUser = await getCurrentUser(req)
    return next()
  } catch (error) {
    return next(error)
  }
}

// Only admins can continue.
async function requireAdmin(req, res, next) {
  try {
    const user = await getCurrentUser(req)

    if (user.role !== 'admin') throw forbidden()

    req.currentUser = user
    return next()
  } catch (error) {
    return next(error)
  }
}

// The user can continue if the route targets their own account (:id), or if they are admin.
async function requireSelfOrAdmin(req, res, next) {
  try {
    const user = await getCurrentUser(req)

    const isSelf = String(user.id) === String(req.params.id)
    const isAdmin = user.role === 'admin'

    if (!isSelf && !isAdmin) throw forbidden()

    req.currentUser = user
    return next()
  } catch (error) {
    return next(error)
  }
}

export { loadCurrentUser, requireAdmin, requireSelfOrAdmin }
