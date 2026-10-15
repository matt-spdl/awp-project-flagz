import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import YAML from "yaml";
import connection from "./config/database.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const docsPath = path.resolve(__dirname, "../../docs/openapi.yaml");
const openApiDocument = YAML.parse(readFileSync(docsPath, "utf8"));

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    service: "backend",
    database:
      connection.state === "authenticated" ? "connected" : "disconnected",
  });
});

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(openApiDocument));

export default app;
