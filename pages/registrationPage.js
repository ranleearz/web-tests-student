import { BasePage } from './basePage.js';

export class RegistrationPage extends BasePage {
  constructor(page) {
    super(page);
    this.form = page.locator('[data-marker="register-form"]');
    this.firstNameInput = this.form.locator('[data-marker="first-name-input"]');
    this.lastNameInput = this.form.locator('[data-marker="last-name-input"]');
    this.emailInput = this.form.locator('[data-marker="email-input"]');
    this.passwordInput = this.form.locator('[data-marker="password-input"]');
    this.confirmPasswordInput = this.form.locator('[data-marker="confirm-password-input"]');
    this.submitButton = this.form.locator('[data-marker="submit-button"]');
  }

  async register({ firstName, lastName, email, password }) {
    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.confirmPasswordInput.fill(password);
    await this.submitButton.click();
    await this.page.waitForURL((url) => url.pathname === '/');
  }
}
