export async function login(request, credentials) {
  const res = await request.post('/api/v1/auth/login', {
    data: credentials,
  });
  if (!res.ok()) {
    throw new Error('Ошибка входа: ' + res.status());
  }
  return res.json();
}

export async function applyAuthToLocalStorage(page, auth) {
  await page.addInitScript(({ user, token }) => {
    localStorage.setItem('auth-storage', JSON.stringify({ state: { user, token }, version: 0 }));
    localStorage.setItem('auth_user', JSON.stringify(user));
    localStorage.setItem('auth_token', token);
  }, { user: auth.user, token: auth.token });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
}
