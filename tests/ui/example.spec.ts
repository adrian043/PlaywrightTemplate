import { test } from "../fixtures/auth.js";
import commonMethods from "../../utilities/commonMethods.js";
import { ExamplePage } from "../../pages/example-page.js";
import { exampleModel } from "../../models/example-model.js";
import uiData from "../../test-data/ui/example.json";

// Template UI spec. It targets placeholder selectors, so it will not pass against a real app until
// pages/example-page.ts is adapted. Copy this file for each feature.

test.describe("Example - items", () => {
  test("Create item", async ({ page, cleanup }) => {
    const item = exampleModel(`${uiData.namePrefix} ${commonMethods.uniqueNumber()}`);
    const examplePage = new ExamplePage(page);

    await commonMethods.navigateTo(page, examplePage.url);
    await examplePage.addItem(item);
    // Register cleanup right after creating, so the item is removed even if an assertion fails.
    cleanup(async () => {
      await commonMethods.navigateTo(page, examplePage.url);
      await examplePage.deleteItem(item.name);
    });

    await examplePage.verifyItemVisible(item.name);
  });
});
