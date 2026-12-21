import { test as authTest, expect } from './auth.fixture.js';
import { loadCredentials } from '../configs/environment.js';
import { login } from '../helpers/auth.js';
import { createAdvertisement, deleteIfOwned } from '../helpers/advertisements.js';

function isCreateAdvertisement(request) {
  return request.method() === 'POST'
    && new URL(request.url()).pathname === '/api/v1/advertisement';
}

export const test = authTest.extend({
  ownedAds: async ({ request, page }, use) => {
    const auth = await login(request, loadCredentials());
    if (!auth.token || !auth.user?.id) {
      throw new Error('Ответ входа не содержит token и user.id');
    }

    const ids = [];
    const createRequests = [];
    const pendingTracks = [];
    const track = (id) => {
      if (!id) throw new Error('Нельзя запомнить объявление без id');
      if (!ids.includes(id)) ids.push(id);
    };

    const onRequest = (browserRequest) => {
      if (!isCreateAdvertisement(browserRequest)) return;
      createRequests.push(browserRequest.url());
      pendingTracks.push((async () => {
        const response = await browserRequest.response();
        if (!response?.ok()) return;
        const body = await response.json();
        if (body?.id) track(body.id);
      })());
    };

    page.on('request', onRequest);

    await use({
      track,
      createRequests,
      async create(fields) {
        const advertisement = await createAdvertisement(request, auth.token, fields);
        track(advertisement.id);
        return advertisement;
      },
    });

    page.off('request', onRequest);
    await Promise.allSettled(pendingTracks);

    const errors = [];
    for (const id of ids) {
      try {
        await deleteIfOwned(request, auth.token, auth.user.id, id);
      } catch (error) {
        errors.push(error);
      }
    }
    if (errors.length > 0) {
      throw new Error(errors.map((error) => error.message).join('\n'));
    }
  },
});

export { expect };
