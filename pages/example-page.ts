import { expect, Page } from "@playwright/test";
import commonMethods from "../utilities/commonMethods.js";
import { Grid } from "../utilities/grid.js";
import type { ExampleModel } from "../models/example-model.js";

/**
 * Page object for one screen: URL, private locator methods, and public actions that
 * describe what a user does. Specs call the actions and never touch locators directly.
 * Copy this file for every new screen.
 */
export class ExamplePage {
  readonly url = "items";
  private readonly grid: Grid;

  constructor(readonly page: Page) {
    this.grid = new Grid(page);
  }

  private addButton() {
    return this.page.locator("#add");
  }

  private deleteButton() {
    return this.page.locator("#delete");
  }

  private nameInput() {
    return this.page.locator("#name");
  }

  private saveButton() {
    return this.page.locator("#save");
  }

  async addItem(item: ExampleModel): Promise<void> {
    await this.addButton().click();
    await this.nameInput().fill(item.name);
    await this.saveButton().click();
    await expect(this.addButton(), "the form should close after saving").toBeVisible();
  }

  async verifyItemVisible(name: string): Promise<void> {
    await this.grid.expectVisible(name);
  }

  async deleteItem(name: string): Promise<void> {
    await this.grid.select(name);
    await commonMethods.confirmPopup(this.page, this.deleteButton());
    await this.grid.expectAbsent(name);
  }
}

export default ExamplePage;
