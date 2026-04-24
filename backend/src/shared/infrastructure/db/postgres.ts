import pg from "pg";

import type { Pool } from "pg";

import type { DatabaseConfig } from "../../../config/types.js";

export const createPostgresPool = (config: DatabaseConfig): Pool => {
  const { Pool: PgPool } = pg;

  return new PgPool({
    host: config.host,
    port: config.port,
    user: config.user,
    password: config.password,
    database: config.database,
    ssl: config.ssl ? { rejectUnauthorized: false } : false
  });
};
