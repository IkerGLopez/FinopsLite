import { describe, it, expect } from "vitest";

import { loadConfig } from "./load-config.js";

const validEnv = {
  DB_HOST: "localhost",
  DB_USER: "admin",
  DB_NAME: "finops"
};

describe("loadConfig", () => {
  it("maps env to AppConfig with correct structure", () => {
    const config = loadConfig(validEnv);

    expect(config.nodeEnv).toBe("development");
    expect(config.port).toBe(3000);
    expect(config.database.host).toBe("localhost");
    expect(config.database.port).toBe(5432);
    expect(config.database.user).toBe("admin");
    expect(config.database.database).toBe("finops");
    expect(config.database.ssl).toBe(false);
    expect(config.azureKeyVault.secretPrefix).toBe("finopslite");
    expect(config.azureKeyVault.useManagedIdentity).toBe(false);
    expect(config.observability.samplingPercentage).toBe(100);
  });

  it("maps explicit env values correctly", () => {
    const source = {
      ...validEnv,
      NODE_ENV: "production",
      PORT: "5000",
      DB_PORT: "5433",
      DB_SSL: "true",
      AZURE_KEY_VAULT_URL: "https://myvault.vault.azure.net/",
      AZURE_KEY_VAULT_SECRET_PREFIX: "myprefix",
      AZURE_USE_MANAGED_IDENTITY: "true"
    };

    const config = loadConfig(source);

    expect(config.nodeEnv).toBe("production");
    expect(config.port).toBe(5000);
    expect(config.database.port).toBe(5433);
    expect(config.database.ssl).toBe(true);
    expect(config.azureKeyVault.url).toBe("https://myvault.vault.azure.net/");
    expect(config.azureKeyVault.secretPrefix).toBe("myprefix");
    expect(config.azureKeyVault.useManagedIdentity).toBe(true);
  });

  it("throws when required env is missing", () => {
    const { DB_HOST, ...source } = validEnv;
    void DB_HOST;

    expect(() => loadConfig(source)).toThrow();
  });
});
