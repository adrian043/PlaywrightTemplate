import { chromium, type FullConfig } from "@playwright/test";
import path from "path";
import fs from "fs";

const AUTH_STATE_FILE = path.join(process.cwd(), ".auth", "admin.json");

/** Logs in once and saves the session, so UI tests start already authenticated. */
async function globalSetup(config: FullConfig): Promise<void> {
  if (
    process.argv.some((arg) => arg.includes("--project=api")) ||
    process.argv.some((arg) => arg.includes("--project=db"))
  ) {
    console.log("Skipping global setup for API/DB tests");
    return;
  }

  if (fs.existsSync(AUTH_STATE_FILE)) {
    console.log("Auth state already exists, skipping login");
    return;
  }

  fs.mkdirSync(path.dirname(AUTH_STATE_FILE), { recursive: true });

  const baseURL = config.projects[0].use.baseURL;
  if (!baseURL || typeof baseURL !== "string") {
    throw new Error("baseURL is not defined - set BASE_URL in .env");
  }

  const browser = await chromium.launch({ headless: process.env.HEADED !== "true" });
  const context = await browser.newContext({ baseURL, viewport: { width: 1920, height: 1080 } });
  const page = await context.newPage();

  // Imported lazily: commonMethods throws at load time when BASE_URL is missing (e.g. db-only runs)
  const { commonMethods } = await import("./utilities/commonMethods.js");
  await commonMethods.authorize(page);

  await context.storageState({ path: AUTH_STATE_FILE });
  await context.close();
  await browser.close();
  console.log(`Auth state saved to ${AUTH_STATE_FILE}`);
}

export default globalSetup;
