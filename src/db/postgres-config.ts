import "dotenv/config";
import { DbConfig } from "./mysql-config.js";

function required(name: string): string {
  const value = process.env[name];
  if (value === undefined || value === "") {
    throw new Error(`Missing required env variable: ${name}`);
  }
  return value;
}

/** Reads PostgreSQL settings from env vars (or .env). Throws early if anything required is missing. */
export function getPostgresConfig(): DbConfig {
  return {
    host: required("DB_HOST"),
    port: Number(process.env.POSTGRES_PORT ?? 5432),
    user: required("DB_USER"),
    password: required("DB_PASSWORD"),
    database: required("DB_NAME"),
    connectTimeoutMs: Number(process.env.TIMEOUT ?? 5000),
  };
}
