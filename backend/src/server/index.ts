import {
  createKeyVaultSecretProvider,
  loadConfig,
  resolveConfigWithSecrets
} from "../config/index.js";
import { createPostgresPool } from "../shared/infrastructure/db/postgres.js";
import {
  initializeApplicationInsights,
  trackServerStartup
} from "../shared/infrastructure/observability/application-insights.js";
import { createApp } from "./app.js";

const bootstrap = async (): Promise<void> => {
  const baseConfig = loadConfig();
  const keyVault = createKeyVaultSecretProvider(baseConfig.azureKeyVault);
  const config = await resolveConfigWithSecrets(baseConfig, keyVault);

  const insightsEnabled = initializeApplicationInsights({
    connectionString: config.observability.applicationInsightsConnectionString,
    samplingPercentage: config.observability.samplingPercentage
  });

  if (insightsEnabled) {
    console.log("Application Insights initialized");
  }

  const dbPool = createPostgresPool(config.database);
  const app = createApp({ dbPool });

  const server = app.listen(config.port, () => {
    console.log(`Backend running on port ${config.port}`);
    trackServerStartup(config.port);
  });

  const shutdown = async (): Promise<void> => {
    server.close();
    await dbPool.end();
  };

  process.on("SIGINT", () => {
    void shutdown().then(() => {
      process.exit(0);
    });
  });

  process.on("SIGTERM", () => {
    void shutdown().then(() => {
      process.exit(0);
    });
  });
};

void bootstrap().catch((error: unknown) => {
  console.error("Backend bootstrap failed", error);
  process.exit(1);
});
