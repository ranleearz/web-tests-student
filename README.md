# UI тесты Testboard

Учебный проект школы QA Авито на **JavaScript и Playwright Test** для сайта [Testboard](https://testboard.avito.com/).

Сделайте **один форк** этого репозитория в свой аккаунт. В нём вы напишете первый UI-тест, затем примените Page Object и выполните лабораторную. Готовых решений в исходной заготовке нет.

Все задания доступны заранее для подготовки. **Сейчас выполняйте и сдавайте только первую практику по автоматизации UI.** Архитектуру и лабораторную можно изучить заранее; к их выполнению и сдаче переходите после соответствующих занятий и объявления преподавателя. Продолжайте работу в этом же форке.

## Задания

| Задание | Когда выполнять | Что нужно сделать | Результат |
| --- | --- | --- | --- |
| [Практика по автоматизации UI](docs/01-first-test.md) | **Сейчас** | Проверить ошибки пустой формы входа | Один тест с двумя проверками |
| [Практика по архитектуре](docs/02-architecture.md) | **Для ознакомления — следующее занятие** | После изучения ООП и архитектуры перенести первый тест на Page Object и добавить два сценария | Три независимых теста, включая вход через API с фикстурой |
| [Лабораторная работа](docs/03-laboratory.md) | **Для ознакомления — после блока практик** | Проверить создание объявлений и избранное, реализовать подготовку и очистку данных | 10 UI-тестов: 5 на публикацию объявления и 5 на избранное |

Каталоги pages, helpers, configs и fixtures созданы в практике по архитектуре. Первый тест пустой формы перенесён из tests/empty-login.spec.js в [tests/practice/login.spec.js](tests/practice/login.spec.js).

## Подготовка

1. Установите [Node.js](https://nodejs.org/en/download) версии 22.15 или новее и [Git](https://git-scm.com/downloads). Используйте WebStorm или VS Code.
2. На странице [qa-course-avito/web-tests-student](https://github.com/qa-course-avito/web-tests-student) нажмите **Fork**, выберите свой аккаунт и затем **Create fork**.
3. В своём форке нажмите **Code** и скопируйте HTTPS-адрес. Клонируйте именно свой репозиторий:

```bash
git clone https://github.com/YOUR_GITHUB_LOGIN/web-tests-student.git
cd web-tests-student
npm ci
npx playwright install chromium
```

В команде замените YOUR_GITHUB_LOGIN на свой GitHub-логин. Если при создании форка изменили имя репозитория, используйте его адрес и название папки. Для отправки изменений настройте [аутентификацию GitHub](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/about-authentication-to-github).

Первую практику выполняйте гостем. Для сценария «Вход через API» в практике по архитектуре подготовьте учебный аккаунт и локальный .env по .env.example. Этот аккаунт можно использовать и в лабораторной. Фотография assets/test-photo.png понадобится для объявлений.

## Запуск и отладка

```bash
# Все тесты проекта
npm test

# Запуск с видимым браузером
npm test -- --headed

# Пошаговая отладка в Playwright Inspector
npm test -- --debug

# Интерактивный режим Playwright
npm test -- --ui

# Открыть HTML-отчёт после запуска
npm run report
```

При падении Playwright сохраняет screenshot и trace в test-results. В HTML-отчёте можно открыть trace; локально его также можно посмотреть командой `npx playwright show-trace`, указав путь к trace.zip. Результаты запусков и данные сессии исключены из Git.

## Первая практика

Тест первой практики выполнялся в tests/empty-login.spec.js. После практики по архитектуре он перенесён в [tests/practice/login.spec.js](tests/practice/login.spec.js) («Пустая форма»). Сценарий **одного test()**:

1. Откройте главную страницу.
2. Откройте форму входа.
3. Отправьте форму с пустыми email и паролем.
4. Проверьте сообщения **«Email обязателен»** и **«Пароль обязателен»**.

Все пять TODO относятся к одному тесту. Локаторы найдите самостоятельно в DevTools. Подробности и критерии готовности — в [задании первой практики](docs/01-first-test.md).

## Практика по архитектуре

Тесты лежат в [tests/practice/login.spec.js](tests/practice/login.spec.js) и разделены на Arrange, Act и Assert:

- **Пустая форма** — гостевая `page`: отправка пустой формы входа, проверка «Email обязателен» и «Пароль обязателен».
- **Вход через API** — фикстура `authedPage`: профиль открывается через меню пользователя, проверяется email из `E2E_USER_EMAIL`.
- **Регистрация** (★) — гостевая `page`: переход из формы входа к регистрации, создание пользователя с уникальным email, проверка этого email в профиле.

### Модули

| Модуль | Назначение |
| --- | --- |
| [pages/basePage.js](pages/basePage.js) | Хранит `page` текущего теста и открывает переданный путь |
| [pages/mainPage.js](pages/mainPage.js) | Главная: открытие страницы, формы входа, профиля и «Мои объявления», поиск по каталогу |
| [pages/loginPopupPage.js](pages/loginPopupPage.js) | Попап входа: кнопка отправки, ошибки email и пароля, переход к регистрации |
| [pages/registrationPage.js](pages/registrationPage.js) | Форма регистрации: заполнение и отправка |
| [pages/profilePage.js](pages/profilePage.js) | Профиль: заголовок и email пользователя |
| [helpers/auth.js](helpers/auth.js) | `login()` — вход через `POST /api/v1/auth/login`; `applyAuthToLocalStorage()` — запись сессии в localStorage |
| [fixtures/auth.fixture.js](fixtures/auth.fixture.js) | Фикстура `authedPage` — авторизованная страница |
| [configs/environment.js](configs/environment.js) | Чтение `.env`, `baseURL` и `loadCredentials()` |

### Настройка

Скопируйте `.env.example` в `.env` и заполните `E2E_USER_EMAIL` и `E2E_USER_PASSWORD` данными учебного аккаунта Testboard. Без `.env` гостевые тесты по-прежнему запускаются, а тест «Вход через API» сообщит, каких переменных не хватает.

### Запуск

```bash
npm test -- tests/practice
npm test -- tests/practice -g "Пустая форма"
npm test -- tests/practice -g "Вход через API"
npm test -- tests/practice -g "Регистрация"
npm test -- tests/practice --repeat-each=3
npm run report
```

## Лабораторная работа

Тесты публикации — в [tests/create/create.spec.js](tests/create/create.spec.js), тесты избранного — в [tests/favorites/favorites.spec.js](tests/favorites/favorites.spec.js). Каждый сценарий это отдельный `test()`. Браузерный контекст у каждого теста свой: публикация идёт через `authedPage`, избранное - гостем через `page`. Объявления для избранного создаются API учебного аккаунта и удаляются после теста, даже если проверка упала. Удаляется только объявление этого теста и только после проверки владельца.

### Настройка

1. В корне форка выполните `npm ci` и `npx playwright install chromium`.
2. Скопируйте `.env.example` в `.env` и заполните `E2E_USER_EMAIL` и `E2E_USER_PASSWORD`. Без файла гостевые тесты запускаются, а сценарии с учебным аккаунтом сообщают, каких переменных не хватает.
3. Фото для формы и для подготовки данных через API: [assets/test-photo.png](assets/test-photo.png).

### Модули

| Модуль | Назначение |
| --- | --- |
| [pages/createAdvertisementPage.js](pages/createAdvertisementPage.js) | Форма публикации: поля, фото, ошибки |
| [pages/myAdvertisementsPage.js](pages/myAdvertisementsPage.js) | «Мои объявления» |
| [pages/advertisementPage.js](pages/advertisementPage.js) | Карточка объявления |
| [pages/favoritesPage.js](pages/favoritesPage.js) | Избранное: список, поиск, сердечко |
| [pages/loginPage.js](pages/loginPage.js) | Страница «Вход в аккаунт» |
| [helpers/advertisements.js](helpers/advertisements.js) | Создание объявления и удаление после проверки владельца |
| [fixtures/advertisements.fixture.js](fixtures/advertisements.fixture.js) | Фикстура `ownedAds`: запоминает id и очищает данные теста |

### Запуск

```bash
npm test -- tests/create -g "Публикация объявления"
npm test -- tests/create -g "Пустая форма создания"
npm test -- tests/create -g "Цена выше миллиона"
npm test -- tests/create -g "Количество больше ста"
npm test -- tests/create -g "Создание объявления гостем"
npm test -- tests/favorites -g "Пустое избранное"
npm test -- tests/favorites -g "Добавление в избранное"
npm test -- tests/favorites -g "Избранное сохраняется после обновления"
npm test -- tests/favorites -g "Удаление из избранного"
npm test -- tests/favorites -g "Поиск без результатов в избранном"

npx playwright test tests/create tests/favorites --repeat-each=3
npm test
npm run report
```

`npm run report` открывает HTML-отчёт. В нём у упавшего теста есть trace: по нему видно, какое значение ожидалось и что показал интерфейс. Локально тот же trace открывается командой `npx playwright show-trace` с путём к `trace.zip`.


### SHA коммита с исправлением правок
75d8d3d8934c9ae6e4dafc6449466d408a2f4dff

## Сохранение работы

После выполнения задания проверьте состав изменений, создайте коммит и отправьте его в свой форк:

```bash
git status
git add tests/empty-login.spec.js
git commit -m "Add first UI test"
git push origin main
git rev-parse HEAD
```

Преподавателю передайте ссылку на свой форк и SHA коммита текущего задания. Сохраните тест и продолжайте работу в этом же репозитории после следующих занятий; повторный форк не нужен. Для следующих заданий добавляйте в коммит созданные модули и тесты.

В Git не должны попадать .env, пароли, токены, сохранённые сессии, node_modules и результаты запусков. Перед отправкой проверяйте `git diff --cached`.

## Полезные ссылки

- [Playwright на JavaScript](https://playwright.dev/docs/intro)
- [Локаторы](https://playwright.dev/docs/locators)
- [Проверки expect](https://playwright.dev/docs/test-assertions)
- [Page Object — к практике по архитектуре](https://playwright.dev/docs/pom)
- [Спецификация API Testboard — к лабораторной](https://testboard.avito.com/docs/swagger.json)
- [Как сделать форк репозитория](https://docs.github.com/en/pull-requests/how-tos/work-with-forks/fork-a-repo)
