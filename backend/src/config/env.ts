import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  DB_HOST: z.string().min(1),
  DB_PORT: z.coerce.number().int().min(1).max(65535).default(5432),
  DB_USER: z.string().min(1),
  DB_PASSWORD: z.string().min(1).optional(),
  DB_NAME: z.string().min(1),
  DB_SSL: z
    .enum(["true", "false"])
    .default("false")
    .transform((value) => value === "true"),
  AZURE_KEY_VAULT_URL: z.string().url().optional(),
  AZURE_KEY_VAULT_SECRET_PREFIX: z.string().min(1).default("finopslite"),
  AZURE_USE_MANAGED_IDENTITY: z
    .enum(["true", "false"])
    .default("false")
    .transform((value) => value === "true"),
  APPLICATIONINSIGHTS_CONNECTION_STRING: z.string().min(1).optional(),
  APPINSIGHTS_SAMPLING_PERCENTAGE: z.coerce.number().min(0).max(100).default(100)
});

export type ParsedEnv = z.infer<typeof envSchema>;

export const parseEnv = (source: NodeJS.ProcessEnv): ParsedEnv => {
  const result = envSchema.safeParse(source);

  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join(".") || "root"}: ${issue.message}`)
      .join("; ");

    throw new Error(`Invalid backend environment configuration: ${details}`);
  }

  return result.data;
};
