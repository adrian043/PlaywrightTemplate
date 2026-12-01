import dotenv from "dotenv";
import { test as base, expect, BrowserContext, Page, TestInfo } from "@playwright/test";
import path from "path";
dotenv.config();

const AUTH_STATE_FILE = path.join(process.cwd(), ".auth", "admin.json");

const baseURL = process.env.BASE_URL;
if (!baseURL) {
  throw new Error("BASE_URL is missing - set it in .env");
}

type CleanupFn = () => Promise<void>;

const failureContextCaptured = new WeakSet<TestInfo>();

/**
 * On an unexpected failure, records what a screenshot often can't show: the URL of every open
 * page. Add app-specific context here (e.g. the text of a visible error dialog). Runs before
 * cleanup, which usually navigates away.
 */
async function captureFailureContext(page: Page, testInfo: TestInfo): Promise<void> {
  if (testInfo.status === testInfo.expectedStatus || failureContextCaptured.has(testInfo)) return;
  failureContextCaptured.add(testInfo);

  const contexts = page.context().browser()?.contexts() ?? [page.context()];
  const pages = contexts.flatMap((context) => context.pages()).filter((p) => !p.isClosed());
  const lines = pages.map((p, index) => `page ${index + 1}: ${p.url()}`);
  await testInfo.attach("failure-context.txt", { body: lines.join("\n"), contentType: "text/plain" });
}

interface TestFixtures {
  adminContext: BrowserContext;
  cleanup: (fn: CleanupFn) => void;
}

/**
 * Import `test` from here in UI specs instead of @playwright/test:
 *  - `page` is already logged in (session saved by globalSetup)
 *  - `cleanup(fn)` registers teardown steps that run after the test, pass or fail, in reverse
 *    order, so dependent objects are deleted before the ones they depend on
 */
const test = base.extend<TestFixtures>({
  cleanup: async ({ page }, use, testInfo) => {
    const cleanupFns: CleanupFn[] = [];
    await use((fn) => {
      cleanupFns.push(fn);
    });
    await captureFailureContext(page, testInfo);
    for (const fn of cleanupFns.reverse()) {
      try {
        await fn();
      } catch (error) {
        console.error("Cleanup failed:", error);
      }
    }
  },

  adminContext: async ({ browser }, use) => {
    const context = await browser.newContext({ baseURL, storageState: AUTH_STATE_FILE });
    await use(context);
    await context.close();
  },

  page: async ({ adminContext }, use, testInfo) => {
    const page = await adminContext.newPage();
    await use(page);
    await captureFailureContext(page, testInfo);
    if (!page.isClosed()) await page.close().catch(() => undefined);
  },
});

export { test, expect };
