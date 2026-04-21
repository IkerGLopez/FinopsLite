import express, { type Express, type Request, type Response } from "express";
import type { Pool } from "pg";

import { DefaultGetHealthUseCase } from "../features/health/application/use-cases/get-health.js";
import { HealthController } from "../features/health/presentation/controllers/health-controller.js";
import { createHealthRouter } from "../features/health/presentation/routes/health-routes.js";
import { requestLoggingMiddleware } from "../shared/presentation/middleware/request-logging.js";

export interface ApplicationDependencies {
  dbPool: Pool;
}

export const createApp = (dependencies: ApplicationDependencies): Express => {
  const app = express();

  app.use(express.json());
  app.use(requestLoggingMiddleware);

  const getHealthUseCase = new DefaultGetHealthUseCase();
  const healthController = new HealthController(getHealthUseCase);

  app.use(createHealthRouter(healthController));

  app.get("/", (_request: Request, response: Response) => {
    response.status(200).json({
      service: "finopslite-backend",
      status: "running",
      hasDatabasePool: Boolean(dependencies.dbPool)
    });
  });

  return app;
};
