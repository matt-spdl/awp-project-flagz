import * as usersRepository from "../modules/users/users.repository.js";
import { HttpError } from "../utils/http-error.js";

async function loadCurrentUser(req, res, next) {
  try {
    const user = await usersRepository.getById(req.user.id);

    if (!user) {
      throw new HttpError(
        401,
        "UNAUTHENTICATED",
        "Your session is no longer valid. Please sign in again.",
      );
    }

    req.currentUser = user;
    return next();
  } catch (error) {
    return next(error);
  }
}

async function requireAdmin(req, res, next) {
  try {
    const user = await usersRepository.getById(req.user.id);

    if (!user) {
      throw new HttpError(
        401,
        "UNAUTHENTICATED",
        "Your session is no longer valid. Please sign in again.",
      );
    }

    if (user.role !== "admin") {
      throw new HttpError(
        403,
        "FORBIDDEN",
        "You do not have permission to perform this action.",
      );
    }

    req.currentUser = user;
    return next();
  } catch (error) {
    return next(error);
  }
}

async function requireSelfOrAdmin(req, res, next) {
  try {
    const user = await usersRepository.getById(req.user.id);

    if (!user) {
      throw new HttpError(
        401,
        "UNAUTHENTICATED",
        "Your session is no longer valid. Please sign in again.",
      );
    }

    const isSelf = String(user.id) === String(req.params.id);
    const isAdmin = user.role === "admin";

    if (!isSelf && !isAdmin) {
      throw new HttpError(
        403,
        "FORBIDDEN",
        "You do not have permission to perform this action.",
      );
    }

    req.currentUser = user;
    return next();
  } catch (error) {
    return next(error);
  }
}

export { loadCurrentUser, requireAdmin, requireSelfOrAdmin };
