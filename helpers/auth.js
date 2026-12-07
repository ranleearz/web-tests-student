export async function login(request, credentials) {
  let lastError;

  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const res = await request.post('/api/v1/auth/login', {
        data: credentials,
      });
      if (!res.ok()) {
        throw new Error('Ошибка входа: ' + res.status());
      }
      return res.json();
    } catch (error) {
      lastError = error;
      if (attempt === 3 || String(error.message).startsWith('Ошибка входа:')) throw error;
    }
  }

  throw lastError;
}

export async function applyAuthToLocalStorage(page, auth) {
  await page.addInitScript(({ user, token }) => {
    localStorage.setItem('auth-storage', JSON.stringify({ state: { user, token }, version: 0 }));
    localStorage.setItem('auth_user', JSON.stringify(user));
    localStorage.setItem('auth_token', token);
  }, { user: auth.user, token: auth.token });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
}
