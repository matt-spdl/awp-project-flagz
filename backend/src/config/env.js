import dotenv from "dotenv";

dotenv.config();

const requiredVariables = [
  "PORT",
  "JWT_SECRET",
  "JWT_EXPIRES_IN",
  "BCRYPT_ROUNDS",
  "DB_PORT",
  "DB_HOST",
  "DB_USER",
  "DB_PASSWORD",
  "DB_NAME",
];

for (const name of requiredVariables) {
  if (!process.env[name]) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
}

export const env = {
  PORT: Number(process.env.PORT || 3000),
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "1h",
  BCRYPT_ROUNDS: Number(process.env.BCRYPT_ROUNDS || 12),
  DB_PORT: Number(process.env.DB_PORT || 3306),
  DB_HOST: process.env.DB_HOST,
  DB_USER: process.env.DB_USER,
  DB_PASSWORD: process.env.DB_PASSWORD,
  DB_NAME: process.env.DB_NAME,
};
