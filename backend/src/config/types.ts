export interface DatabaseConfig {
  host: string;
  port: number;
  user: string;
  password?: string;
  database: string;
  ssl: boolean;
}

export interface AzureKeyVaultConfig {
  url?: string;
  secretPrefix: string;
  useManagedIdentity: boolean;
}

export interface AppConfig {
  nodeEnv: "development" | "test" | "production";
  port: number;
  database: DatabaseConfig;
  azureKeyVault: AzureKeyVaultConfig;
  observability: {
    applicationInsightsConnectionString?: string;
    samplingPercentage: number;
  };
}
