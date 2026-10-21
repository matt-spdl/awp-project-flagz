import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export function generateToken(userId, userRole) {
  return jwt.sign({ sub: userId, role: userRole }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
    algorithm: "HS256",
  });
}

export function verifyToken(token) {
  return jwt.verify(token, env.JWT_SECRET, {
    algorithms: ["HS256"],
  });
}
