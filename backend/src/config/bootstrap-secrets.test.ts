import { describe, it, expect } from "vitest";

import { resolveConfigWithSecrets, resolveDatabaseConfig } from "./bootstrap-secrets.js";
import type { AppConfig, DatabaseConfig } from "./types.js";
import type { KeyVaultSecretProvider } from "./key-vault.js";

const baseDatabase: DatabaseConfig = {
  host: "localhost",
  port: 5432,
  user: "admin",
  database: "finops",
  ssl: false
};

const baseConfig: AppConfig = {
  nodeEnv: "test",
  port: 3000,
  database: baseDatabase,
  azureKeyVault: {
    url: undefined,
    secretPrefix: "finopslite",
    useManagedIdentity: false
  },
  observability: {
    samplingPercentage: 100
  }
};

describe("resolveDatabaseConfig", () => {
  it("returns base config when password is already present", async () => {
    const dbWithPassword: DatabaseConfig = {
      ...baseDatabase,
      password: "existing-password"
    };

    const fakeProvider: KeyVaultSecretProvider = {
      getSecret: async () => {
        throw new Error("Should not be called");
      }
    };

    const result = await resolveDatabaseConfig(dbWithPassword, fakeProvider);

    expect(result.password).toBe("existing-password");
  });

  it("resolves password from Key Vault when not present", async () => {
    const fakeProvider: KeyVaultSecretProvider = {
      getSecret: async (name: string) =>
        name === "db-password" ? "kv-secret" : undefined
    };

    const result = await resolveDatabaseConfig(baseDatabase, fakeProvider);

    expect(result.password).toBe("kv-secret");
  });

  it("throws when no password and Key Vault returns undefined", async () => {
    const fakeProvider: KeyVaultSecretProvider = {
      getSecret: async () => undefined
    };

    await expect(resolveDatabaseConfig(baseDatabase, fakeProvider)).rejects.toThrow(
      "Database password is required"
    );
  });
});

describe("resolveConfigWithSecrets", () => {
  it("resolves full config with Key Vault password", async () => {
    const fakeProvider: KeyVaultSecretProvider = {
      getSecret: async (name: string) =>
        name === "db-password" ? "resolved-secret" : undefined
    };

    const result = await resolveConfigWithSecrets(baseConfig, fakeProvider);

    expect(result.database.password).toBe("resolved-secret");
    expect(result.nodeEnv).toBe("test");
    expect(result.port).toBe(3000);
  });

  it("preserves existing password when present", async () => {
    const configWithPassword: AppConfig = {
      ...baseConfig,
      database: { ...baseDatabase, password: "env-password" }
    };

    const fakeProvider: KeyVaultSecretProvider = {
      getSecret: async () => {
        throw new Error("Should not be called");
      }
    };

    const result = await resolveConfigWithSecrets(configWithPassword, fakeProvider);

    expect(result.database.password).toBe("env-password");
  });
});
