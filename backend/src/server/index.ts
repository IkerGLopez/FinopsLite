import { createKeyVaultSecretProvider, loadConfig } from "../config/index.js";
import { createPostgresPool } from "../shared/infrastructure/db/postgres.js";
import { createApp } from "./app.js";

const config = loadConfig();
const keyVault = createKeyVaultSecretProvider(config.azureKeyVault);

void keyVault;

const dbPool = createPostgresPool(config.database);
const app = createApp({ dbPool });

const server = app.listen(config.port, () => {
  console.log(`Backend running on port ${config.port}`);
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
