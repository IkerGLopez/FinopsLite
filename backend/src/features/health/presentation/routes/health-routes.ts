import { Router, type Request, type Response } from "express";

import type { HealthController } from "../controllers/health-controller.js";

export const createHealthRouter = (controller: HealthController): Router => {
  const router = Router();

  router.get("/health", (request: Request, response: Response) => {
    controller.getHealth(request, response);
  });

  return router;
};
