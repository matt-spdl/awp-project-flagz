import * as usersRepository from "./users.repository.js";
import { hashPassword, comparePassword } from "../../utils/password.js";
import { AppError } from "../../utils/app-error.js";
import { sendSuccess } from "../../utils/api-response.js";

async function getById(req, res, next) {
  try {
    const { id } = req.validated.params;
    const user = await usersRepository.getById(id);

    if (!user) {
      throw new AppError(404, "USER_NOT_FOUND", "User not found.");
    }

    return sendSuccess(res, 200, user);
  } catch (error) {
    return next(error);
  }
}

async function search(req, res, next) {
  try {
    const filters = req.validated.query;
    const result = await usersRepository.search(filters);

    return sendSuccess(res, 200, result.data, result.pagination);
  } catch (error) {
    return next(error);
  }
}

async function create(req, res, next) {
  try {
    const { username, display_name, password } = req.validated.body;
    const password_hash = await hashPassword(password);

    const user = await usersRepository.create({
      username,
      display_name,
      password_hash,
    });

    return sendSuccess(res, 201, user);
  } catch (error) {
    return next(error);
  }
}

async function update(req, res, next) {
  try {
    const { id } = req.validated.params;
    const { username, display_name, password, current_password, role } =
      req.validated.body;

    const isSelf = String(req.currentUser.id) === String(id);
    const isAdmin = req.currentUser.role === "admin";

    if (role !== undefined && !isAdmin) {
      throw new AppError(
        403,
        "FORBIDDEN",
        "Only administrators can change user roles.",
      );
    }

    if (password !== undefined && isSelf && !isAdmin) {
      if (!current_password) {
        throw new AppError(
          400,
          "CURRENT_PASSWORD_REQUIRED",
          "Current password is required to change your password.",
        );
      }

      const passwordHash = await usersRepository.getPasswordHashById(id);

      if (!passwordHash) {
        throw new AppError(404, "USER_NOT_FOUND", "User not found.");
      }

      const valid = await comparePassword(current_password, passwordHash);

      if (!valid) {
        throw new AppError(
          400,
          "INVALID_CURRENT_PASSWORD",
          "Current password is incorrect.",
        );
      }
    }

    const changes = {};

    if (username !== undefined) changes.username = username;
    if (display_name !== undefined) changes.display_name = display_name;
    if (role !== undefined) changes.role = role;

    if (password !== undefined) {
      changes.password_hash = await hashPassword(password);
    }

    const user = await usersRepository.update(id, changes);

    if (!user) {
      throw new AppError(404, "USER_NOT_FOUND", "User not found.");
    }

    return sendSuccess(res, 200, user);
  } catch (error) {
    return next(error);
  }
}

async function remove(req, res, next) {
  try {
    const { id } = req.validated.params;
    const { password } = req.validated.body;

    const isSelf = String(req.currentUser.id) === String(id);
    const isAdmin = req.currentUser.role === "admin";

    if (isSelf && !isAdmin) {
      if (!password) {
        throw new AppError(
          400,
          "CURRENT_PASSWORD_REQUIRED",
          "Current password is required to delete your account.",
        );
      }

      const passwordHash = await usersRepository.getPasswordHashById(id);

      if (!passwordHash) {
        throw new AppError(404, "USER_NOT_FOUND", "User not found.");
      }

      const valid = await comparePassword(password, passwordHash);

      if (!valid) {
        throw new AppError(
          400,
          "INVALID_CURRENT_PASSWORD",
          "Current password is incorrect.",
        );
      }
    }

    const deleted = await usersRepository.remove(id);

    if (!deleted) {
      throw new AppError(404, "USER_NOT_FOUND", "User not found.");
    }

    return sendSuccess(res, 200, { id, deleted: true });
  } catch (error) {
    return next(error);
  }
}

export { getById, search, create, update, remove };
