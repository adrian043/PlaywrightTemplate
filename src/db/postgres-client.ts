import pg, { QueryResultRow } from "pg";
import { test } from "@playwright/test";
import { DbConfig } from "./mysql-config.js";

/** Thin wrapper over pg so tests don't depend on the driver API directly. */
export class PostgresClient {
  private client?: pg.Client;

  constructor(private readonly config: DbConfig) {}

  async connect(): Promise<void> {
    if (this.client) return;
    // No password here or in any attachment below - these land in the Allure
    // report, which can be a build artifact shared more widely than CI logs.
    const target = {
      host: this.config.host,
      port: this.config.port,
      user: this.config.user,
      database: this.config.database,
    };
    // A pg.Client can't be reused after a failed connect, so only keep it on success.
    const client = new pg.Client({
      host: this.config.host,
      port: this.config.port,
      user: this.config.user,
      password: this.config.password,
      database: this.config.database,
      connectionTimeoutMillis: this.config.connectTimeoutMs,
    });
    try {
      await client.connect();
      this.client = client;
      await this.attachToAllure("DB Connection", target);
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      const message = `PostgreSQL connection to ${this.config.host}:${this.config.port} failed: ${reason}`;
      // Attach the full wrapped message (not just the inner driver reason) so
      // the report shows exactly what gets thrown - and what any
      // .rejects.toThrow(...) assertion in a test is actually matching against.
      await this.attachToAllure("DB Connection Error", { ...target, error: message });
      throw new Error(message);
    }
  }

  /** pg has no native ping, so a trivial round-trip query stands in for it. */
  async ping(): Promise<void> {
    await this.conn().query("SELECT 1");
  }

  /** Placeholders use PostgreSQL syntax: $1, $2, ... */
  async query<T extends QueryResultRow = QueryResultRow>(
    sql: string,
    params: unknown[] = [],
  ): Promise<T[]> {
    await this.attachToAllure("DB Query", { sql, params });
    try {
      const { rows } = await this.conn().query<T>(sql, params);
      await this.attachToAllure("DB Query Result", {
        sql,
        params,
        rowCount: rows.length,
        rows,
      });
      return rows;
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      await this.attachToAllure("DB Query Error", { sql, params, error: reason });
      throw error;
    }
  }

  async close(): Promise<void> {
    if (!this.client) return;
    await this.client.end();
    this.client = undefined;
  }

  private conn(): pg.Client {
    if (!this.client)
      throw new Error("PostgresClient is not connected. Call connect() first.");
    return this.client;
  }

  /** Attachments are best-effort: a worker-scoped client can outlive any single
   * test's execution window, so test.info() isn't always available. */
  private async attachToAllure(name: string, data: unknown): Promise<void> {
    try {
      await test.info().attach(name, {
        body: JSON.stringify(data, null, 2),
        contentType: "application/json",
      });
    } catch {
      // No active test to attach to - nothing to do.
    }
  }
}
