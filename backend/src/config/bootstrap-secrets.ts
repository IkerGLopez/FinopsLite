import type { AppConfig, DatabaseConfig } from "./types.js";
import type { KeyVaultSecretProvider } from "./key-vault.js";

const DB_PASSWORD_SECRET_NAME = "db-password";

export const resolveDatabaseConfig = async (
  baseConfig: DatabaseConfig,
  keyVaultSecretProvider: KeyVaultSecretProvider
): Promise<DatabaseConfig> => {
  if (baseConfig.password && baseConfig.password.length > 0) {
    return baseConfig;
  }

  const secretPassword = await keyVaultSecretProvider.getSecret(DB_PASSWORD_SECRET_NAME);

  if (!secretPassword) {
    throw new Error(
      `Database password is required. Provide DB_PASSWORD or Key Vault secret '${DB_PASSWORD_SECRET_NAME}'.`
    );
  }

  return {
    ...baseConfig,
    password: secretPassword
  };
};

export const resolveConfigWithSecrets = async (
  config: AppConfig,
  keyVaultSecretProvider: KeyVaultSecretProvider
): Promise<AppConfig> => {
  const database = await resolveDatabaseConfig(config.database, keyVaultSecretProvider);

  return {
    ...config,
    database
  };
};
