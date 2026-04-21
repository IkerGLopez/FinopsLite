import type { HealthResponse } from "../../../../../../shared/src/health/types.js";

export interface GetHealthUseCase {
  execute(): HealthResponse;
}

export class DefaultGetHealthUseCase implements GetHealthUseCase {
  public execute(): HealthResponse {
    return {
      status: "ok",
      service: "finopslite-backend",
      timestamp: new Date().toISOString()
    };
  }
}
