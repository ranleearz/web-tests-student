import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

export const advertisementPhotoPath = fileURLToPath(
  new URL('../assets/test-photo.png', import.meta.url),
);

export async function createAdvertisement(request, token, fields) {
  const photoPath = fields.photoPath ?? advertisementPhotoPath;
  const buffer = await readFile(photoPath);
  const multipart = {
    title: fields.title,
    description: fields.description,
    photos: {
      name: 'test-photo.png',
      mimeType: 'image/png',
      buffer,
    },
  };

  if (fields.price != null) multipart.price = String(fields.price);
  if (fields.quantity != null) multipart.quantity = String(fields.quantity);

  const response = await request.post('/api/v1/advertisement', {
    headers: { Authorization: `Bearer ${token}` },
    multipart,
  });
  const body = await response.text();
  if (!response.ok()) {
    throw new Error(`Не удалось создать объявление: ${response.status()} ${body}`);
  }

  const advertisement = JSON.parse(body);
  if (!advertisement.id) {
    throw new Error(`В ответе создания нет id. Поля: ${Object.keys(advertisement).join(', ')}`);
  }
  return advertisement;
}

export async function deleteIfOwned(request, token, ownerId, id) {
  const response = await request.get('/api/v1/advertisement', { params: { id } });
  if (response.status() === 404) return;

  const body = await response.text();
  if (!response.ok()) {
    throw new Error(`Не удалось прочитать объявление ${id}: ${response.status()} ${body}`);
  }

  const advertisement = JSON.parse(body);
  const owner = advertisement.user_id ?? advertisement.user?.id;
  if (owner !== ownerId) {
    throw new Error(`Объявление ${id} принадлежит ${owner}, ожидался владелец ${ownerId}`);
  }

  const deleted = await request.delete('/api/v1/advertisement', {
    params: { id },
    headers: { Authorization: `Bearer ${token}` },
  });
  if (deleted.status() !== 204 && deleted.status() !== 404) {
    throw new Error(`Не удалось удалить объявление ${id}: ${deleted.status()} ${await deleted.text()}`);
  }
}
