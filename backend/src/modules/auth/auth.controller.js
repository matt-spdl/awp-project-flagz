import { sendApiResponse } from "../../utils/api-response.js";
import { HttpError } from "../../utils/http-error.js";
import { generateToken } from "../../utils/jwt.js";
import { comparePassword, hashPassword } from "../../utils/password.js";
import * as usersRepository from "../users/users.repository.js";

async function login(req, res) {
  const { username, password } = req.validated.body;

  const user = await usersRepository.getForAuthentication(username);

  const INVALID_CREDENTIALS = new HttpError(
    401,
    "INVALID_CREDENTIALS",
    "The username or password is incorrect.",
  );

  if (!user) throw INVALID_CREDENTIALS;

  if (!(await comparePassword(password, user.password_hash))) {
    throw INVALID_CREDENTIALS;
  }

  await usersRepository.updateLastLogin(user.id);
  const token = generateToken(user.id, user.role);

  const publicUser = {
    id: user.id,
    username: user.username,
    display_name: user.display_name,
    role: user.role,
  };
  return sendApiResponse(res, { status: 200, data: { ...publicUser, token } });
}

async function register(req, res) {
  const { username, display_name, password } = req.validated.body;

  const existingUser = await usersRepository.getByUsername(username);

  if (existingUser) {
    throw new HttpError(
      409,
      "USERNAME_UNAVAILABLE",
      "Unable to create the account with this username. Please choose another one.",
    );
  }

  const password_hash = await hashPassword(password);

  const user = await usersRepository.create({
    username,
    display_name,
    password_hash,
  });

  await usersRepository.updateLastLogin(user.id);
  const token = generateToken(user.id, user.role);

  return sendApiResponse(res, {
    status: 201,
    data: { ...user, token },
  });
}

export { login, register };
