import type { NextFunction, Request, Response } from "express";

export const requestLoggingMiddleware = (
  request: Request,
  response: Response,
  next: NextFunction
): void => {
  const start = process.hrtime.bigint();

  response.on("finish", () => {
    const durationNs = process.hrtime.bigint() - start;
    const durationMs = Number(durationNs) / 1_000_000;

    console.log(
      JSON.stringify({
        type: "http_request",
        method: request.method,
        path: request.originalUrl,
        statusCode: response.statusCode,
        durationMs: Math.round(durationMs * 100) / 100
      })
    );
  });

  next();
};
