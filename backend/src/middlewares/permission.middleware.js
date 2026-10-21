import * as usersRepository from "../modules/users/users.repository.js";
import { AppError } from "../utils/app-error.js";

async function loadCurrentUser(req, res, next) {
  try {
    const user = await usersRepository.getById(req.user.id);

    if (!user) {
      throw new AppError(401, "UNAUTHENTICATED", "User no longer exists.");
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
      throw new AppError(401, "UNAUTHENTICATED", "User no longer exists.");
    }

    if (user.role !== "admin") {
      throw new AppError(403, "FORBIDDEN", "Admin access required.");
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
      throw new AppError(401, "UNAUTHENTICATED", "User no longer exists.");
    }

    const isSelf = String(user.id) === String(req.params.id);
    const isAdmin = user.role === "admin";

    if (!isSelf && !isAdmin) {
      throw new AppError(403, "FORBIDDEN", "Access denied.");
    }

    req.currentUser = user;
    return next();
  } catch (error) {
    return next(error);
  }
}

export { loadCurrentUser, requireAdmin, requireSelfOrAdmin };
