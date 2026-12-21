import { PASSWORD, users } from '../../src/data/users';
import { expect, test } from '../../src/fixtures/test';

// Project 3 starts here: API tests need no browser, so they run in milliseconds.

test('login returns a token and the user', { tag: '@smoke' }, async ({ request }) => {
  const response = await request.post('/api/auth/login', {
    data: { email: users.admin.email, password: PASSWORD },
  });

  expect(response.status()).toBe(200);
  const body = await response.json();
  expect(body.token).toMatch(/^[\w-]+\.[\w-]+\.[\w-]+$/); // three parts: a JWT
  expect(body.user).toMatchObject({
    email: users.admin.email,
    role: 'ADMIN',
    tenantName: users.admin.tenant,
  });
  expect(body.user, 'the password hash must never leave the server').not.toHaveProperty('passwordHash');
});

test('a wrong password answers 401 with a problem document', async ({ request }) => {
  const response = await request.post('/api/auth/login', {
    data: { email: users.admin.email, password: 'wrong' },
  });

  expect(response.status()).toBe(401);
  expect((await response.json()).detail).toBe('Invalid email or password.');
});

test('a request without token answers 401', async ({ request }) => {
  const response = await request.get('/api/customers');

  expect(response.status()).toBe(401);
});
