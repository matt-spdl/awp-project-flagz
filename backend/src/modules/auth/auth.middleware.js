import { verifyToken } from "../../utils/jwt.js";
import { HttpError } from "../../utils/http-error.js";

function unauthenticated() {
  return new HttpError(
    401,
    "UNAUTHENTICATED",
    "Your session is missing or invalid. Please sign in again.",
  );
}

function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return next(unauthenticated());
  }

  const parts = authHeader.split(" ");
  const scheme = parts[0];
  const token = parts[1];

  if (parts.length !== 2 || scheme !== "Bearer" || !token) {
    return next(unauthenticated());
  }

  try {
    const payload = verifyToken(token);

    req.user = {
      id: payload.sub,
      role: payload.role,
    };

    return next();
  } catch {
    return next(unauthenticated());
  }
}

export { authenticate };
