import { BasePage } from './basePage.js';

export class CreateAdvertisementPage extends BasePage {
  constructor(page) {
    super(page);
    this.form = page.locator('[data-marker="create-ad-form"]');
    this.titleInput = page.locator('[data-marker="title-input"]');
    this.descriptionInput = page.locator('[data-marker="description-input"]');
    this.priceInput = page.locator('[data-marker="price-input"]');
    this.quantityToggle = page.locator('[data-marker="quantity-toggle"]');
    this.quantityInput = page.locator('[data-marker="quantity-input"]');
    this.photoInput = page.locator('[data-marker="photo-input"]');
    this.photoPreview = page.locator('[data-marker^="new-photo-preview-"]');
    this.submitButton = page.locator('[data-marker="submit-button"]');
    this.titleError = page.locator('[data-marker="title-error"]');
    this.descriptionError = page.locator('[data-marker="description-error"]');
    this.photoError = page.locator('[data-marker="photo-error"]');
    this.priceError = page.locator('[data-marker="price-error"]');
    this.quantityError = page.locator('[data-marker="quantity-error"]');
  }

  async open() {
    await this.openDirect();
    await this.form.waitFor();
  }

  async openDirect() {
    await super.open('/advertisements/create');
  }

  async fill({ title, description, price, quantity, photoPath } = {}) {
    if (title != null) await this.titleInput.fill(title);
    if (description != null) await this.descriptionInput.fill(description);
    if (price != null) await this.priceInput.fill(String(price));
    if (photoPath) {
      await this.photoInput.setInputFiles(photoPath);
      await this.photoPreview.first().waitFor();
    }
    if (quantity != null) {
      await this.quantityToggle.click();
      await this.quantityInput.fill(String(quantity));
    }
  }

  async submit() {
    await this.submitButton.click();
  }

  async submitAndReadCreated() {
    const createdResponse = this.page.waitForResponse((response) => {
      const request = response.request();
      return request.method() === 'POST'
        && new URL(response.url()).pathname === '/api/v1/advertisement'
        && response.ok();
    });
    await this.submit();
    return (await createdResponse).json();
  }
}
