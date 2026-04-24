import { describe, it, expect } from "vitest";

import { parseEnv } from "./env.js";

const validEnv = {
  DB_HOST: "localhost",
  DB_USER: "admin",
  DB_NAME: "finops"
};

describe("parseEnv", () => {
  it("parses valid minimal env with defaults", () => {
    const result = parseEnv(validEnv);

    expect(result.NODE_ENV).toBe("development");
    expect(result.PORT).toBe(3000);
    expect(result.DB_HOST).toBe("localhost");
    expect(result.DB_PORT).toBe(5432);
    expect(result.DB_USER).toBe("admin");
    expect(result.DB_NAME).toBe("finops");
    expect(result.DB_SSL).toBe(false);
    expect(result.AZURE_USE_MANAGED_IDENTITY).toBe(false);
    expect(result.APPINSIGHTS_SAMPLING_PERCENTAGE).toBe(100);
  });

  it("parses explicit values overriding defaults", () => {
    const source = {
      ...validEnv,
      NODE_ENV: "production",
      PORT: "8080",
      DB_PORT: "5433",
      DB_SSL: "true",
      AZURE_USE_MANAGED_IDENTITY: "true",
      APPINSIGHTS_SAMPLING_PERCENTAGE: "50"
    };

    const result = parseEnv(source);

    expect(result.NODE_ENV).toBe("production");
    expect(result.PORT).toBe(8080);
    expect(result.DB_PORT).toBe(5433);
    expect(result.DB_SSL).toBe(true);
    expect(result.AZURE_USE_MANAGED_IDENTITY).toBe(true);
    expect(result.APPINSIGHTS_SAMPLING_PERCENTAGE).toBe(50);
  });

  it("throws when DB_HOST is missing", () => {
    const { DB_HOST, ...source } = validEnv;
    void DB_HOST;

    expect(() => parseEnv(source)).toThrow(
      "Invalid backend environment configuration"
    );
  });

  it("throws when DB_USER is missing", () => {
    const { DB_USER, ...source } = validEnv;
    void DB_USER;

    expect(() => parseEnv(source)).toThrow(
      "Invalid backend environment configuration"
    );
  });

  it("throws when DB_NAME is missing", () => {
    const { DB_NAME, ...source } = validEnv;
    void DB_NAME;

    expect(() => parseEnv(source)).toThrow(
      "Invalid backend environment configuration"
    );
  });

  it("throws when PORT is out of range", () => {
    const source = { ...validEnv, PORT: "0" };

    expect(() => parseEnv(source)).toThrow();
  });

  it("throws when AZURE_KEY_VAULT_URL is not a valid URL", () => {
    const source = { ...validEnv, AZURE_KEY_VAULT_URL: "not-a-url" };

    expect(() => parseEnv(source)).toThrow();
  });

  it("accepts optional DB_PASSWORD when provided", () => {
    const source = { ...validEnv, DB_PASSWORD: "secret123" };
    const result = parseEnv(source);

    expect(result.DB_PASSWORD).toBe("secret123");
  });

  it("accepts optional APPLICATIONINSIGHTS_CONNECTION_STRING when provided", () => {
    const source = {
      ...validEnv,
      APPLICATIONINSIGHTS_CONNECTION_STRING: "InstrumentationKey=abc"
    };
    const result = parseEnv(source);

    expect(result.APPLICATIONINSIGHTS_CONNECTION_STRING).toBe(
      "InstrumentationKey=abc"
    );
  });
});
