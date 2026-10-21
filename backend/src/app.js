import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import YAML from "yaml";
import connection from "./config/database.js";
import usersRouter from "./modules/users/users.routes.js";
import { errorHandler } from "./middlewares/error.middleware.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const docsPath = path.resolve(__dirname, "../../docs/openapi.yaml");
const openApiDocument = YAML.parse(readFileSync(docsPath, "utf8"));

const app = express();

app.use(express.json());

app.use("/api", usersRouter);

app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    service: "backend",
    database:
      connection.state === "authenticated" ? "connected" : "disconnected",
  });
});

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(openApiDocument));

app.use(errorHandler);

export default app;
