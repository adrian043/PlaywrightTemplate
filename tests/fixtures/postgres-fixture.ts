import { test as base } from "@playwright/test";
import { getPostgresConfig } from "../../src/db/postgres-config.js";
import { PostgresClient } from "../../src/db/postgres-client.js";

type DbWorkerFixtures = {
  postgresDb: PostgresClient;
};

/**
 * Worker-scoped: one PostgreSQL connection per Playwright worker, opened on first use
 * and closed when the worker shuts down. Import `test` from here instead of @playwright/test.
 */
export const test = base.extend<{}, DbWorkerFixtures>({
  postgresDb: [
    async ({}, use) => {
      const client = new PostgresClient(getPostgresConfig());
      await client.connect();
      await use(client);
      await client.close();
    },
    { scope: "worker" },
  ],
});

export { expect } from "@playwright/test";
