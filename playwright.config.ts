import { defineConfig, devices } from "@playwright/test";
import dotenv from "dotenv";
dotenv.config();

/*
 * Local debugging: set HEADED=true (e.g. in .env) for a visible, maximized browser.
 * Otherwise (default, and on CI) tests run headless with a fixed 1920x1080 viewport.
 * A headless browser ignores --start-maximized, so `viewport: null` there means 800x600.
 */
const headed = process.env.HEADED === "true";
const slowMo = parseInt(process.env.SLOW_MOTION || "0");

export default defineConfig({
  testDir: "./tests",
  globalSetup: "./globalSetup.ts",
  globalTeardown: "./globalTeardown.ts",
  timeout: 60 * 1000,
  expect: { timeout: 5000 },
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  /* UI tests share one session/environment, so run serially. */
  workers: 1,
  reporter: [["line"], ["allure-playwright"], ["html", { open: "never" }]],
  use: {
    baseURL: process.env.BASE_URL,
    headless: !headed,
    /* A missing element fails fast instead of eating the whole test timeout. */
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    launchOptions: { slowMo },
  },

  /* The projects are independent: --project=ui runs only UI tests. */
  projects: [
    {
      name: "api",
      testDir: "./tests/api",
      use: { ...devices["Desktop Chrome"], trace: "on" },
      outputDir: "test-results/api",
    },
    {
      name: "ui",
      testDir: "./tests/ui",
      use: {
        browserName: "chromium",
        viewport: headed ? null : { width: 1920, height: 1080 },
        launchOptions: { args: headed ? ["--start-maximized"] : [], slowMo },
        screenshot: { mode: "only-on-failure", fullPage: true },
        video: "off",
        trace: "retain-on-first-failure",
      },
      outputDir: "test-results/ui",
    },
    {
      name: "db",
      testDir: "./tests/db",
    },
  ],
});
