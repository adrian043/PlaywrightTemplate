import "dotenv/config";

export interface DbConfig {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
  connectTimeoutMs: number;
}

function required(name: string): string {
  const value = process.env[name];
  if (value === undefined || value === "") {
    throw new Error(`Missing required env variable: ${name}`);
  }
  return value;
}

/** Reads MySQL settings from env vars (or .env). Throws early if anything required is missing. */
export function getMySqlConfig(): DbConfig {
  return {
    host: required("MYSQL_HOST"),
    port: Number(process.env.MYSQL_PORT ?? 3306),
    user: required("MYSQL_USER"),
    password: required("MYSQL_PASSWORD"),
    database: required("MYSQL_DATABASE"),
    connectTimeoutMs: Number(process.env.TIMEOUT ?? 5000),
  };
}
