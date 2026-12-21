import { BasePage } from './basePage.js';

export class FavoritesPage extends BasePage {
  constructor(page) {
    super(page);
    this.heading = page.locator('[data-marker="favorites-title"]');
    this.emptyMessage = page.getByRole('heading', { name: 'В избранном пока пусто', exact: true });
    this.searchInput = page.locator('[data-marker="favorites-search"]');
    this.cards = page.locator('[data-marker="advertisement-card"]');
  }

  async open() {
    await super.open('/favorites');
    await this.heading.waitFor();
  }

  async reload() {
    await this.page.reload();
    await this.heading.waitFor();
  }

  async search(query) {
    await this.searchInput.fill(query);
  }

  async clearSearch() {
    await this.searchInput.fill('');
  }

  cardByTitle(title) {
    return this.cards.filter({
      has: this.page.getByRole('heading', { level: 3, name: title, exact: true }),
    });
  }

  cardTitle(card) {
    return card.locator('[data-marker="ad-card-title"]');
  }

  cardLink(card) {
    return card.locator('a[href^="/advertisements/"]');
  }

  favoriteButton(card) {
    return card.locator('[data-marker="favorite-button"]');
  }

  async toggleFavorite(card) {
    await this.favoriteButton(card).click();
  }
}
