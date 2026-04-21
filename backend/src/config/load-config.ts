import { parseEnv } from "./env.js";
import type { AppConfig } from "./types.js";

export const loadConfig = (source: NodeJS.ProcessEnv = process.env): AppConfig => {
  const env = parseEnv(source);

  return {
    nodeEnv: env.NODE_ENV,
    port: env.PORT,
    database: {
      host: env.DB_HOST,
      port: env.DB_PORT,
      user: env.DB_USER,
      password: env.DB_PASSWORD,
      database: env.DB_NAME,
      ssl: env.DB_SSL
    },
    azureKeyVault: {
      url: env.AZURE_KEY_VAULT_URL,
      secretPrefix: env.AZURE_KEY_VAULT_SECRET_PREFIX,
      useManagedIdentity: env.AZURE_USE_MANAGED_IDENTITY
    },
    observability: {
      applicationInsightsConnectionString: env.APPLICATIONINSIGHTS_CONNECTION_STRING,
      samplingPercentage: env.APPINSIGHTS_SAMPLING_PERCENTAGE
    }
  };
};
