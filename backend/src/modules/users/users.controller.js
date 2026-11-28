import * as usersRepository from "./users.repository.js";
import { hashPassword, comparePassword } from "../../utils/password.js";
import { HttpError } from "../../utils/http-error.js";
import { sendApiResponse } from "../../utils/api-response.js";

function userNotFound() {
  return new HttpError(404, "USER_NOT_FOUND", "The requested user was not found.");
}

// Otherwise the last admin could lock everybody out of the admin pages
function adminCannotRemoveThemself() {
  return new HttpError(403, "FORBIDDEN", "An admin cannot remove their own admin access.");
}

async function getById(req, res) {
  const { id } = req.validated.params;
  const user = await usersRepository.getById(id);

  if (!user) throw userNotFound();

  return sendApiResponse(res, { data: user });
}

async function search(req, res) {
  const result = await usersRepository.search(req.validated.query);

  return sendApiResponse(res, { data: result.data, meta: result.pagination });
}

async function create(req, res) {
  const { username, display_name, password } = req.validated.body;
  const user = await usersRepository.create({
    username,
    display_name,
    password_hash: await hashPassword(password),
  });

  return sendApiResponse(res, { status: 201, data: user });
}

async function update(req, res) {
  const { id } = req.validated.params;
  const { username, display_name, password, current_password, role } =
    req.validated.body;

  const isSelf = id === req.user.id;
  const isAdmin = req.user.role === "admin";

  if (role !== undefined && !isAdmin) {
    throw new HttpError(
      403,
      "FORBIDDEN",
      "You do not have permission to change user roles.",
    );
  }

  if (isSelf && isAdmin && role === "user") {
    throw adminCannotRemoveThemself();
  }

  if (password !== undefined) {
    await verifyActorPassword(req.user.id, current_password);
  }

  const changes = {};

  if (username !== undefined) changes.username = username;
  if (display_name !== undefined) changes.display_name = display_name;
  if (role !== undefined) changes.role = role;
  if (password !== undefined) {
    changes.password_hash = await hashPassword(password);
  }

  const user = await usersRepository.update(id, changes);
  if (!user) throw userNotFound();

  return sendApiResponse(res, { data: user });
}

async function remove(req, res) {
  const { id } = req.validated.params;

  const isSelf = id === req.user.id;
  const isAdmin = req.user.role === "admin";

  if (isSelf && isAdmin) {
    throw adminCannotRemoveThemself();
  }

  await verifyActorPassword(req.user.id, req.validated.body.password);

  const deleted = await usersRepository.remove(id);
  if (!deleted) throw userNotFound();

  return sendApiResponse(res, { data: { id, deleted: true } });
}

async function verifyActorPassword(actorId, password) {
  const invalidPassword = new HttpError(
    401,
    "INVALID_PASSWORD",
    "The provided password is incorrect.",
  );

  const passwordHash = await usersRepository.getPasswordHashById(actorId);
  if (!passwordHash) throw invalidPassword;

  const isValid = await comparePassword(password, passwordHash);
  if (!isValid) throw invalidPassword;
}

export { getById, search, create, update, remove };
