import { verifyToken } from "../../utils/jwt.js";
import { HttpError } from "../../utils/http-error.js";

function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;

  // Format of the authorization header should be: "Bearer <token>"
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next(
      new HttpError(
        401,
        "UNAUTHENTICATED",
        "Your session is missing or invalid. Please sign in again.",
      ),
    );
  }

  const [scheme, token, ...extra] = authHeader.split(" ");
  if (scheme !== "Bearer" || !token || extra.length > 0) {
    return next(
      new HttpError(
        401,
        "UNAUTHENTICATED",
        "Your session is missing or invalid. Please sign in again.",
      ),
    );
  }

  try {
    const payload = verifyToken(token);

    // JWT's payload contains the user id and role
    req.user = {
      id: payload.sub,
      role: payload.role,
    };

    return next();
  } catch {
    return next(
      new HttpError(
        401,
        "UNAUTHENTICATED",
        "Your session is missing or invalid. Please sign in again.",
      ),
    );
  }
}

export { authenticate };
