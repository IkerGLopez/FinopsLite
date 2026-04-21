import type { Request, Response } from "express";

import type { GetHealthUseCase } from "../../application/use-cases/get-health.js";

export class HealthController {
  public constructor(private readonly getHealthUseCase: GetHealthUseCase) {}

  public getHealth(_request: Request, response: Response): void {
    const payload = this.getHealthUseCase.execute();
    response.status(200).json(payload);
  }
}
