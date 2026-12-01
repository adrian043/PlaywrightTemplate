import { test as base } from "@playwright/test";
import { getMySqlConfig } from "../../src/db/mysql-config.js";
import { MySqlClient } from "../../src/db/mysql-client.js";

type DbWorkerFixtures = {
  mysqlDb: MySqlClient;
};

/**
 * Worker-scoped: one MySQL connection per Playwright worker, opened on first use
 * and closed when the worker shuts down. Import `test` from here instead of @playwright/test.
 */
export const test = base.extend<{}, DbWorkerFixtures>({
  mysqlDb: [
    async ({}, use) => {
      const client = new MySqlClient(getMySqlConfig());
      await client.connect();
      await use(client);
      await client.close();
    },
    { scope: "worker" },
  ],
});

export { expect } from "@playwright/test";
