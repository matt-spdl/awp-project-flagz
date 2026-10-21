import { verifyToken } from "../../utils/jwt.js";

function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;

  // Format of the authorization header should be: "Bearer <token>"
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      error: "Authentication required",
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    const payload = verifyToken(token);

    // JWT's payload contains the user id and role
    req.user = {
      id: payload.sub,
      role: payload.role,
    };

    return next();
  } catch {
    return res.status(401).json({
      error: "Invalid or expired token",
    });
  }
}

export { authenticate };
