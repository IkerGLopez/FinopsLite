import { ManagedIdentityCredential } from "@azure/identity";
import { SecretClient } from "@azure/keyvault-secrets";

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

class AzureManagedIdentityKeyVaultSecretProvider implements KeyVaultSecretProvider {
  private readonly client: SecretClient;

  public constructor(keyVaultUrl: string) {
    this.client = new SecretClient(keyVaultUrl, new ManagedIdentityCredential());
  }

  public async getSecret(secretName: string): Promise<string | undefined> {
    const secret = await this.client.getSecret(secretName);
    return secret.value;
  }
}

export const createKeyVaultSecretProvider = (
  keyVaultConfig: AzureKeyVaultConfig
): KeyVaultSecretProvider => {
  if (keyVaultConfig.url && keyVaultConfig.useManagedIdentity) {
    return new AzureManagedIdentityKeyVaultSecretProvider(keyVaultConfig.url);
  }

  return new EnvironmentKeyVaultSecretProvider(keyVaultConfig.secretPrefix);
};
