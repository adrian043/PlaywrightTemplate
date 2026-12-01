import { test, expect } from "../fixtures/mysql-fixture.js";
import { getMySqlConfig } from "../../src/db/mysql-config.js";
import { MySqlClient } from "../../src/db/mysql-client.js";

test.describe("MySQL connection @db @mysql", () => {
  test("responds to ping", async ({ mysqlDb }) => {
    await expect(mysqlDb.ping()).resolves.toBeUndefined();
  });

  test("executes SELECT 1", async ({ mysqlDb }) => {
    const rows = await mysqlDb.query("SELECT 1 AS ok");
    expect(rows[0].ok).toBe(1);
  });

  test("is connected to the expected database", async ({ mysqlDb }) => {
    const rows = await mysqlDb.query(
      "SELECT DATABASE() AS db, VERSION() AS version",
    );
    expect(rows[0].db).toBe(getMySqlConfig().database);
    test.info().annotations.push({
      type: "mysql-version",
      description: String(rows[0].version),
    });
  });

  test("rejects invalid credentials", async () => {
    const config = getMySqlConfig();
    const password = "definitely-wrong-password";
    const client = new MySqlClient({ ...config, password });
    // Safe to show: this is a deliberately fake password for this negative
    // test, not the real credential (which MySqlClient never attaches).
    await test.info().attach("Attempted credentials", {
      body: JSON.stringify({ user: config.user, password }, null, 2),
      contentType: "application/json",
    });
    await expect(client.connect()).rejects.toThrow(/Access denied/);
  });

  test("fails fast on unreachable host", async () => {
    // 10.255.255.1 is a non-routable address, so the connect attempt should hit the timeout.
    const client = new MySqlClient({
      ...getMySqlConfig(),
      host: "10.255.255.1",
      connectTimeoutMs: 2000,
    });
    const started = Date.now();
    await expect(client.connect()).rejects.toThrow(
      /MySQL connection to 10\.255\.255\.1:\d+ failed: .*(ETIMEDOUT|timeout)/i,
    );
    expect(Date.now() - started).toBeLessThan(5000);
  });
});
