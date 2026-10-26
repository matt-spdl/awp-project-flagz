import dotenv from "dotenv";

dotenv.config();

const PORT = Number(process.env.PORT || 3000);
const DB_PORT = Number(process.env.DB_PORT || 3306);
const BCRYPT_ROUNDS = Number(process.env.BCRYPT_ROUNDS || 12);
const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "1h";
const DB_HOST = process.env.DB_HOST;
const DB_USER = process.env.DB_USER;
const DB_PASSWORD = process.env.DB_PASSWORD;
const DB_NAME = process.env.DB_NAME;

export const env = {
  PORT,
  DB_PORT,
  BCRYPT_ROUNDS,
  JWT_SECRET,
  JWT_EXPIRES_IN,
  DB_HOST,
  DB_USER,
  DB_PASSWORD,
  DB_NAME,
};
