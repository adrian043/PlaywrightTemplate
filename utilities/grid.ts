import { expect, Locator, Page } from "@playwright/test";

/**
 * Helper for a data grid / table. Adapt the selectors to the grid your app uses.
 * Pass `root` (e.g. "#gridbox01") on pages that show more than one grid.
 */
export class Grid {
  private readonly root: Locator;

  constructor(
    private readonly page: Page,
    root?: Locator | string,
  ) {
    this.root = typeof root === "string" ? page.locator(root) : (root ?? page.locator("body"));
  }

  /** A row whose text contains `text`. */
  row(text: string): Locator {
    return this.root.locator("tr", { hasText: text }).first();
  }

  async select(text: string): Promise<void> {
    await this.row(text).click();
  }

  async expectVisible(text: string): Promise<void> {
    await expect(this.row(text), `"${text}" should be in the grid`).toBeVisible();
  }

  async expectAbsent(text: string): Promise<void> {
    await expect(this.root.locator("tr", { hasText: text }), `"${text}" should not be in the grid`).toHaveCount(0);
  }
}
