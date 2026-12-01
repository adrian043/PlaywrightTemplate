import { test, expect } from "@playwright/test";
import { attachRequestResponse } from "../../utilities/apiTestHelper.js";
import { loadApiTestData } from "../../utilities/apiTestData.js";

// Template API spec. Data comes from test-data/api/<env>.json (pick the env with API_ENV).
const testData = loadApiTestData();

test.describe("Example API", () => {
  test("GET health returns 200", async ({ request }) => {
    const url = String(testData.health.path);
    const response = await request.get(url);
    await attachRequestResponse("GET", url, response);
    expect(response.status()).toBe(200);
  });

  test("Known server bug - skipped with a reason from the test data", async ({ request }) => {
    // The skip reason lives in the JSON, so one environment can skip while another still runs it.
    test.skip(!!testData.knownBug.skip, testData.knownBug.skip);
    const url = String(testData.knownBug.path);
    const response = await request.get(url);
    await attachRequestResponse("GET", url, response);
    expect(response.ok()).toBe(true);
  });
});
