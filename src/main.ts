import "dotenv/config";
import express from "express";
import * as trpcExpress from "@trpc/server/adapters/express";
import appRouter from "./routes/main.router";
import { createContext } from "./lib/trpc/context";
import {
  createOpenApiExpressMiddleware,
  generateOpenApiDocument,
} from "trpc-to-openapi";
import swaggerUi from "swagger-ui-express";
import { baseApiUrl, baseUrl } from "./utils/str";
import { config } from "./config/index";
import { startTimeoutDetector } from "./jobs/timeout-detector";

const app = express();

// Add body parsing middleware
app.use(express.json());

// 2. OpenAPI / REST middleware
app.use(
  config.app.apiPrefix,
  createOpenApiExpressMiddleware({ router: appRouter, createContext }),
);

export const openApiDoc = generateOpenApiDocument(appRouter, {
  title: "Distributed Task System API",
  version: "1.0.0",
  baseUrl: `${baseApiUrl}`,
});
app.get("/openapi.json", (_, res) => {
  res.json(openApiDoc);
});
// 4. Optional: Serve Swagger UI
app.use("/docs", swaggerUi.serve, swaggerUi.setup(openApiDoc));

// 1. Standard tRPC middleware
app.use(
  "/trpc",
  trpcExpress.createExpressMiddleware({
    router: appRouter,
    createContext,
  }),
);

// Start the timeout detection job
startTimeoutDetector();

app.listen(config.server.port, () => {
  console.log("Main server started on port", config.server.port);
});
