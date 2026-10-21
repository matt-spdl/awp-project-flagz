// config/database.js
import mysql from "mysql2/promise";
import { env } from "./env.js";

const connection = mysql.createPool({
  port: env.DB_PORT,
  host: env.DB_HOST,
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  database: env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
});

export default connection;
