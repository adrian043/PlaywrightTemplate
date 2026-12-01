import { APIResponse, test } from "@playwright/test";

/**
 * Attaches a request/response pair to the test report (HTML + Allure), so a failing API test
 * shows exactly what was sent and what came back. Call it after every request.
 */
export async function attachRequestResponse(
  method: string,
  url: string,
  response: APIResponse,
  requestBody?: unknown,
): Promise<void> {
  let responseBody: unknown;
  try {
    responseBody = await response.json();
  } catch {
    responseBody = await response.text();
  }
  await test.info().attach("API Request & Response", {
    body: JSON.stringify(
      {
        request: { method, url, body: requestBody ?? null },
        response: { status: response.status(), statusText: response.statusText(), body: responseBody },
      },
      null,
      2,
    ),
    contentType: "application/json",
  });
}
