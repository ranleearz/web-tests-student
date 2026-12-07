import { test, expect } from '../../fixtures/advertisements.fixture.js';
import { advertisementPhotoPath } from '../../helpers/advertisements.js';
import { MainPage } from '../../pages/mainPage.js';
import { CreateAdvertisementPage } from '../../pages/createAdvertisementPage.js';
import { MyAdvertisementsPage } from '../../pages/myAdvertisementsPage.js';
import { AdvertisementPage } from '../../pages/advertisementPage.js';
import { LoginPage } from '../../pages/loginPage.js';

function createRequestsOf(page) {
  const urls = [];
  page.on('request', (request) => {
    if (request.method() !== 'POST') return;
    if (new URL(request.url()).pathname === '/api/v1/advertisement') urls.push(request.url());
  });
  return urls;
}

function expectedPrice(amount) {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    minimumFractionDigits: 0,
  }).format(amount).replace(/[\u00a0\u202f\u2009]/g, ' ').trim();
}

async function actualPrice(locator) {
  const text = await locator.innerText();
  return text.replace(/[\u00a0\u202f\u2009]/g, ' ').trim();
}

test('Публикация объявления', async ({ authedPage, ownedAds }) => {
  test.setTimeout(60_000);

  // Arrange
  const title = `Lab ${Date.now()}`;
  const advertisement = {
    title,
    description: `Описание ${title}`,
    price: 1500,
    quantity: 3,
    photoPath: advertisementPhotoPath,
  };
  const mainPage = new MainPage(authedPage);
  const createPage = new CreateAdvertisementPage(authedPage);
  const myAdsPage = new MyAdvertisementsPage(authedPage);
  const advertisementPage = new AdvertisementPage(authedPage);
  await createPage.open();
  await createPage.fill(advertisement);

  // Act
  const createdResponse = authedPage.waitForResponse((response) => {
    const request = response.request();
    return request.method() === 'POST'
      && new URL(response.url()).pathname === '/api/v1/advertisement'
      && response.ok();
  });
  await createPage.submit();
  const created = await (await createdResponse).json();
  ownedAds.track(created.id);

  await mainPage.open();
  await mainPage.openMyAdvertisements();

  // Assert
  const myCard = myAdsPage.cardByTitle(advertisement.title);
  await expect(myCard).toHaveCount(1);
  await expect(myAdsPage.cardTitle(myCard)).toHaveText(advertisement.title);

  // Act
  await mainPage.open();
  await mainPage.search(advertisement.title);

  // Assert
  const card = mainPage.cardByTitle(advertisement.title);
  await expect(card).toHaveCount(1);
  await expect(mainPage.cardTitle(card)).toHaveText(advertisement.title);

  // Act
  await mainPage.cardLink(card).click();

  // Assert
  await expect(advertisementPage.title).toHaveText(advertisement.title);
  await expect(advertisementPage.description).toHaveText(advertisement.description);
  expect(await actualPrice(advertisementPage.price)).toBe(expectedPrice(advertisement.price));
  await expect(advertisementPage.quantity).toHaveText(`В наличии ${advertisement.quantity} шт.`);
  await expect(advertisementPage.photo(advertisement.title)).toBeVisible();
});

test('Пустая форма создания', async ({ authedPage }) => {
  // Arrange
  const createPage = new CreateAdvertisementPage(authedPage);
  await createPage.open();

  // Act
  await createPage.submit();

  // Assert
  await expect(createPage.form).toBeVisible();
  await expect(authedPage).toHaveURL(/\/advertisements\/create$/);
  await expect(createPage.titleError).toHaveText('Введите название объявления');
  await expect(createPage.descriptionError).toHaveText('Добавьте описание');
  await expect(createPage.photoError).toHaveText('Загрузите хотя бы одну фотографию');
});

test('Цена выше миллиона', async ({ authedPage }) => {
  // Arrange
  const title = `Цена ${Date.now()}`;
  const advertisement = {
    title,
    description: `Описание ${title}`,
    price: 1_000_001,
    photoPath: advertisementPhotoPath,
  };
  const createPage = new CreateAdvertisementPage(authedPage);
  const createRequests = createRequestsOf(authedPage);
  await createPage.open();
  await createPage.fill(advertisement);

  // Act
  await createPage.submit();

  // Assert
  await expect(createPage.form).toBeVisible();
  await expect(authedPage).toHaveURL(/\/advertisements\/create$/);
  await expect(createPage.priceError).toHaveText('Цена не должна превышать 1 000 000 ₽');
  await expect(createPage.titleInput).toHaveValue(advertisement.title);
  await expect(createPage.descriptionInput).toHaveValue(advertisement.description);
  await expect(createPage.priceInput).toHaveValue(String(advertisement.price));
  await expect(createPage.photoPreview).toBeVisible();
  expect(createRequests, 'Запрос на создание объявления не должен отправляться').toEqual([]);
});

test('Количество больше ста', async ({ authedPage }) => {
  // Arrange
  const title = `Штуки ${Date.now()}`;
  const advertisement = {
    title,
    description: `Описание ${title}`,
    price: 1000,
    quantity: 101,
    photoPath: advertisementPhotoPath,
  };
  const createPage = new CreateAdvertisementPage(authedPage);
  const createRequests = createRequestsOf(authedPage);
  await createPage.open();
  await createPage.fill(advertisement);

  // Act
  await createPage.submit();

  // Assert
  await expect(createPage.form).toBeVisible();
  await expect(authedPage).toHaveURL(/\/advertisements\/create$/);
  await expect(createPage.quantityError).toHaveText('Количество не должно превышать 100');
  await expect(createPage.titleInput).toHaveValue(advertisement.title);
  await expect(createPage.descriptionInput).toHaveValue(advertisement.description);
  await expect(createPage.priceInput).toHaveValue(String(advertisement.price));
  await expect(createPage.quantityInput).toHaveValue(String(advertisement.quantity));
  await expect(createPage.photoPreview).toBeVisible();
  expect(createRequests, 'Запрос на создание объявления не должен отправляться').toEqual([]);
});

test('Создание объявления гостем', async ({ page }) => {
  // Arrange
  const loginPage = new LoginPage(page);

  // Act
  await page.goto('/advertisements/create');

  // Assert
  await expect(page).toHaveURL(/\/auth\/login$/);
  await expect(loginPage.heading).toHaveText('Вход в аккаунт');
});
