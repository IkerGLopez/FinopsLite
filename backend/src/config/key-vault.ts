import type { AzureKeyVaultConfig } from "./types.js";

export interface KeyVaultSecretProvider {
  getSecret(secretName: string): Promise<string | undefined>;
}

class EnvironmentKeyVaultSecretProvider implements KeyVaultSecretProvider {
  public constructor(private readonly secretPrefix: string) {}

  public async getSecret(secretName: string): Promise<string | undefined> {
    const envName = `${this.secretPrefix}_${secretName}`
      .replace(/[^a-zA-Z0-9_]/g, "_")
      .toUpperCase();

    return process.env[envName];
  }
}

export const createKeyVaultSecretProvider = (
  keyVaultConfig: AzureKeyVaultConfig
): KeyVaultSecretProvider => {
  if (keyVaultConfig.url) {
    return {
      async getSecret(secretName: string): Promise<string | undefined> {
        void secretName;
        return undefined;
      }
    };
  }

  return new EnvironmentKeyVaultSecretProvider(keyVaultConfig.secretPrefix);
};
