import { test, expect } from "../fixtures/postgres-fixture.js";
import { getPostgresConfig } from "../../src/db/postgres-config.js";
import { PostgresClient } from "../../src/db/postgres-client.js";

test.describe("PostgreSQL connection @db @postgres", () => {
  test("responds to ping", async ({ postgresDb }) => {
    await expect(postgresDb.ping()).resolves.toBeUndefined();
  });

  test("executes SELECT 1", async ({ postgresDb }) => {
    const rows = await postgresDb.query("SELECT 1 AS ok");
    expect(rows[0].ok).toBe(1);
  });

  test("is connected to the expected database", async ({ postgresDb }) => {
    const rows = await postgresDb.query(
      "SELECT current_database() AS db, version() AS version",
    );
    expect(rows[0].db).toBe(getPostgresConfig().database);
    test.info().annotations.push({
      type: "postgres-version",
      description: String(rows[0].version),
    });
  });

  test("rejects invalid credentials", async () => {
    const config = getPostgresConfig();
    const password = "definitely-wrong-password";
    const client = new PostgresClient({ ...config, password });
    // Safe to show: this is a deliberately fake password for this negative
    // test, not the real credential (which PostgresClient never attaches).
    await test.info().attach("Attempted credentials", {
      body: JSON.stringify({ user: config.user, password }, null, 2),
      contentType: "application/json",
    });
    await expect(client.connect()).rejects.toThrow(
      /password authentication failed/,
    );
  });

  test("fails fast on unreachable host", async () => {
    // 10.255.255.1 is a non-routable address, so the connect attempt should hit the timeout.
    const client = new PostgresClient({
      ...getPostgresConfig(),
      host: "10.255.255.1",
      connectTimeoutMs: 2000,
    });
    const started = Date.now();
    await expect(client.connect()).rejects.toThrow(
      /PostgreSQL connection to 10\.255\.255\.1:\d+ failed: .*(ETIMEDOUT|timeout)/i,
    );
    expect(Date.now() - started).toBeLessThan(5000);
  });
});
