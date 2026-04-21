import type { HealthResponse } from "../../../../shared/src/health/index.js";

import { resolveApiBaseUrl } from "./config.js";

const createHealthUrl = (): string => `${resolveApiBaseUrl()}/health`;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const isHealthResponse = (value: unknown): value is HealthResponse => {
  if (!isRecord(value)) {
    return false;
  }

  return (
    value.status === "ok" &&
    typeof value.service === "string" &&
    typeof value.timestamp === "string"
  );
};

export const fetchHealth = async (): Promise<HealthResponse> => {
  const response = await fetch(createHealthUrl(), {
    method: "GET"
  });

  if (!response.ok) {
    throw new Error(`Health request failed with ${response.status}`);
  }

  const payload: unknown = await response.json();

  if (!isHealthResponse(payload)) {
    throw new Error("Invalid health response payload");
  }

  return payload;
};
