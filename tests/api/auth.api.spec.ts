import { expectProblem } from '../../src/api/api-client';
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

  const problem = await expectProblem(response, 401);
  expect(problem.detail).toBe('Invalid email or password.');
});

test('a login without email answers 400 and names the field', async ({ request }) => {
  const response = await request.post('/api/auth/login', { data: { password: PASSWORD } });

  const problem = await expectProblem(response, 400);
  expect(problem.errors).toEqual({ email: 'Email is required' });
});

test('a request without token answers 401', async ({ request }) => {
  const response = await request.get('/api/customers');

  expect(response.status()).toBe(401);
});

test('a forged token answers 401', async ({ request }) => {
  const response = await request.get('/api/customers', {
    headers: { Authorization: 'Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJoYWNrZXIifQ.invalid-signature' },
  });

  expect(response.status()).toBe(401);
});

test('me returns the signed-in user', async ({ apiAs }) => {
  const api = await apiAs('accountant');

  const response = await api.get('/api/auth/me');

  expect(response.status()).toBe(200);
  expect(await response.json()).toMatchObject({ email: users.accountant.email, role: 'ACCOUNTANT' });
});
