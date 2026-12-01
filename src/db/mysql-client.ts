import mysql, { Connection, RowDataPacket } from "mysql2/promise";
import { test } from "@playwright/test";
import { DbConfig } from "./mysql-config.js";

/** Thin wrapper over mysql2 so tests don't depend on the driver API directly. */
export class MySqlClient {
  private connection?: Connection;

  constructor(private readonly config: DbConfig) {}

  async connect(): Promise<void> {
    if (this.connection) return;
    // No password here or in any attachment below - these land in the Allure
    // report, which can be a build artifact shared more widely than CI logs.
    const target = {
      host: this.config.host,
      port: this.config.port,
      user: this.config.user,
      database: this.config.database,
    };
    try {
      this.connection = await mysql.createConnection({
        host: this.config.host,
        port: this.config.port,
        user: this.config.user,
        password: this.config.password,
        database: this.config.database,
        connectTimeout: this.config.connectTimeoutMs,
      });
      await this.attachToAllure("DB Connection", target);
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      const message = `MySQL connection to ${this.config.host}:${this.config.port} failed: ${reason}`;
      // Attach the full wrapped message (not just the inner driver reason) so
      // the report shows exactly what gets thrown - and what any
      // .rejects.toThrow(...) assertion in a test is actually matching against.
      await this.attachToAllure("DB Connection Error", { ...target, error: message });
      throw new Error(message);
    }
  }

  async ping(): Promise<void> {
    await this.conn().ping();
  }

  async query<T extends RowDataPacket = RowDataPacket>(
    sql: string,
    params: unknown[] = [],
  ): Promise<T[]> {
    await this.attachToAllure("DB Query", { sql, params });
    try {
      const [rows] = await this.conn().query<T[]>(sql, params);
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
    if (!this.connection) return;
    await this.connection.end();
    this.connection = undefined;
  }

  private conn(): Connection {
    if (!this.connection)
      throw new Error("MySqlClient is not connected. Call connect() first.");
    return this.connection;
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
