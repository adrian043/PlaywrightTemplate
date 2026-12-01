import { expect, Page } from "@playwright/test";

/** Login screen. Replace the url and selectors with your application's. */
export class LoginPage {
  readonly url = "login";

  constructor(private readonly page: Page) {}

  private usernameInput() {
    return this.page.locator("#username");
  }

  private passwordInput() {
    return this.page.locator("#password");
  }

  private loginButton() {
    return this.page.locator("#login");
  }

  async login(username: string, password: string): Promise<void> {
    await this.page.goto(this.url);
    await this.usernameInput().fill(username);
    await this.passwordInput().fill(password);
    await this.loginButton().click();
    // Replace with something that only exists once logged in
    await expect(this.loginButton()).toBeHidden();
  }
}
