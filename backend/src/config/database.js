import dotenv from "dotenv";

dotenv.config();

const DATABASE_HOST = process.env.DATABASE_HOST || "db";
const DATABASE_PORT = process.env.DATABASE_PORT || "5432";
const DATABASE_NAME = process.env.DATABASE_NAME || process.env.POSTGRES_DB || "awp_assessment";
const DATABASE_USER = process.env.DATABASE_USER || process.env.POSTGRES_USER || "awp_user";
const DATABASE_PASSWORD = process.env.DATABASE_PASSWORD || process.env.POSTGRES_PASSWORD || "awp_password";

export const DATABASE_URL =
  process.env.DATABASE_URL ||
  `postgresql://${DATABASE_USER}:${DATABASE_PASSWORD}@${DATABASE_HOST}:${DATABASE_PORT}/${DATABASE_NAME}?schema=public`;
