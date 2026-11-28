import * as usersRepository from "./users.repository.js";
import { hashPassword, comparePassword } from "../../utils/password.js";
import { HttpError } from "../../utils/http-error.js";
import { sendApiResponse } from "../../utils/api-response.js";

async function getById(req, res) {
  const { id } = req.validated.params;
  const user = await usersRepository.getById(id);

  if (!user) throw new HttpError(404, "USER_NOT_FOUND", "The requested user was not found.");

  // ?include=stats adds the quiz statistics of the user
  if (req.validated.query.include === "stats") {
    const statsByUserId = await usersRepository.getStatsByUserIds([user.id]);
    user.stats = statsByUserId[user.id];
  }

  return sendApiResponse(res, { data: user });
}

async function search(req, res) {
  const result = await usersRepository.search(req.validated.query);

  // ?include=stats adds the quiz statistics of each user of the page
  if (req.validated.query.include === "stats") {
    const userIds = result.data.map((user) => user.id);
    const statsByUserId = await usersRepository.getStatsByUserIds(userIds);

    for (const user of result.data) {
      user.stats = statsByUserId[user.id];
    }
  }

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

  if (role !== undefined && req.currentUser.role !== "admin") {
    throw new HttpError(
      403,
      "FORBIDDEN",
      "You do not have permission to change user roles.",
    );
  }

  if (password !== undefined) {
    await verifyActorPassword(req.currentUser.id, current_password);
  }

  const changes = {};

  if (username !== undefined) changes.username = username;
  if (display_name !== undefined) changes.display_name = display_name;
  if (role !== undefined) changes.role = role;
  if (password !== undefined)
    changes.password_hash = await hashPassword(password);

  const user = await usersRepository.update(id, changes);
  if (!user) throw new HttpError(404, "USER_NOT_FOUND", "The requested user was not found.");

  return sendApiResponse(res, { data: user });
}

async function remove(req, res) {
  const { id } = req.validated.params;

  await verifyActorPassword(req.currentUser.id, req.validated.body.password);

  const deleted = await usersRepository.remove(id);

  if (!deleted) throw new HttpError(404, "USER_NOT_FOUND", "The requested user was not found.");

  return sendApiResponse(res, { data: { id, deleted: true } });
}

async function verifyActorPassword(actorId, password) {
  const passwordHash = await usersRepository.getPasswordHashById(actorId);

  if (!passwordHash || !(await comparePassword(password, passwordHash))) {
    throw new HttpError(
      401,
      "INVALID_PASSWORD",
      "The provided password is incorrect.",
    );
  }
}

export { getById, search, create, update, remove };
