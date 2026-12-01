import dotenv from "dotenv";
import { expect, Locator, Page } from "@playwright/test";
import { LoginPage } from "../pages/login-page.js";
dotenv.config();

const baseURL = process.env.BASE_URL;
if (!baseURL) {
  throw new Error("BASE_URL is missing - set it in .env");
}

/** Shared helpers used by page objects, fixtures and specs. Add app-wide helpers here. */
export const commonMethods = {
  /** Random 5-digit number, for unique test-data names. */
  uniqueNumber(): number {
    return Math.floor(10000 + Math.random() * 90000);
  },

  async navigateTo(page: Page, path: string): Promise<void> {
    await page.goto(path);
  },

  /** Logs in with ADMIN_USERNAME / ADMIN_PASSWORD from .env. */
  async authorize(page: Page): Promise<void> {
    const username = process.env.ADMIN_USERNAME;
    const password = process.env.ADMIN_PASSWORD;
    if (!username || !password) {
      throw new Error("ADMIN_USERNAME / ADMIN_PASSWORD are missing - set them in .env");
    }
    await new LoginPage(page).login(username, password);
  },

  /** Clicks a button that opens a confirmation dialog and accepts it. Adapt the selector to your app. */
  async confirmPopup(page: Page, trigger: Locator): Promise<void> {
    page.once("dialog", (dialog) => dialog.accept());
    await trigger.click();
  },

  async selectOptionByText(select: Locator, text: string): Promise<void> {
    await select.selectOption({ label: text });
  },

  async replaceInputText(input: Locator, value: string): Promise<void> {
    await input.fill("");
    await input.fill(value);
  },

  /** Assertion with a readable failure message. */
  async assertVisible(locator: Locator, message: string): Promise<void> {
    await expect(locator, message).toBeVisible();
  },

  /** Attaches a screenshot to the test report. */
  async attachScreenshot(page: Page, name: string): Promise<void> {
    const { test } = await import("@playwright/test");
    await test.info().attach(name, { body: await page.screenshot({ fullPage: true }), contentType: "image/png" });
  },
};

export default commonMethods;
