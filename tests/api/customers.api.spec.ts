import { Customer, Page, expectProblem } from '../../src/api/api-client';
import { buildCustomer } from '../../src/data/factories';
import { stableCompany } from '../../src/data/users';
import { expect, test } from '../../src/fixtures/test';

test.describe('create and read', () => {
  test('POST creates a customer and GET returns it', { tag: '@smoke' }, async ({ api }) => {
    const data = buildCustomer();

    const created = await api.post('/api/customers', data);

    expect(created.status()).toBe(201);
    const customer = (await created.json()) as Customer;
    expect(customer).toMatchObject(data);
    expect(customer.id).toEqual(expect.any(Number));

    const fetched = await api.get(`/api/customers/${customer.id}`);
    expect(fetched.status()).toBe(200);
    expect(await fetched.json()).toEqual(customer);
  });

  test('the email is stored in lower case and trimmed', async ({ api }) => {
    const data = buildCustomer();

    const customer = await api.createCustomer({
      ...data,
      name: `  ${data.name}  `,
      email: data.email.toUpperCase(),
    });

    expect(customer.name).toBe(data.name);
    expect(customer.email).toBe(data.email);
  });

  test('optional fields may be left out', async ({ api }) => {
    const { name, email } = buildCustomer();

    const customer = await api.createCustomer({ name, email });

    expect(customer).toMatchObject({ phone: null, city: null, country: null, vatNumber: null });
  });

  test('an unknown id answers 404', async ({ api }) => {
    const problem = await expectProblem(await api.get('/api/customers/99999999'), 404);

    expect(problem.detail).toBe('Customer 99999999 was not found.');
  });
});

test.describe('validation errors', () => {
  const invalidBodies = [
    { title: 'missing name', change: { name: '' }, field: 'name', message: 'Name is required' },
    { title: 'malformed email', change: { email: 'nope' }, field: 'email', message: 'Enter a valid email' },
    {
      title: 'name of 121 characters',
      change: { name: 'x'.repeat(121) },
      field: 'name',
      message: 'Name is at most 120 characters',
    },
    {
      title: 'malformed VAT number',
      change: { vatNumber: 'fr-1' },
      field: 'vatNumber',
      message: 'VAT number looks like FR12345678901',
    },
  ];

  // One data-driven test per rule: each failure names the rule that broke.
  for (const { title, change, field, message } of invalidBodies) {
    test(`POST with ${title} answers 400`, async ({ api }) => {
      const response = await api.post('/api/customers', buildCustomer(change));

      const problem = await expectProblem(response, 400);
      expect(problem.errors).toEqual({ [field]: message });
    });
  }

  test('a name of exactly 120 characters is accepted (boundary)', async ({ api }) => {
    const name = `QA ${'x'.repeat(117)}`;

    const response = await api.post('/api/customers', buildCustomer({ name }));

    expect(response.status()).toBe(201);
  });

  test('a duplicate email answers 400 on create and on update', async ({ api }) => {
    const first = await api.createCustomer(buildCustomer());
    const second = await api.createCustomer(buildCustomer());

    const onCreate = await api.post('/api/customers', buildCustomer({ email: first.email }));
    const onUpdate = await api.put(`/api/customers/${second.id}`, { ...second, email: first.email });

    expect((await expectProblem(onCreate, 400)).errors).toEqual({
      email: 'A customer with this email already exists',
    });
    expect((await expectProblem(onUpdate, 400)).errors).toEqual({
      email: 'A customer with this email already exists',
    });
  });

  test('a field with the wrong JSON type answers 400', async ({ api }) => {
    const response = await api.post('/api/customers', { ...buildCustomer(), name: { first: 'QA' } });

    await expectProblem(response, 400);
  });
});

test.describe('update and delete', () => {
  test('PUT replaces the customer', async ({ api }) => {
    const customer = await api.createCustomer(buildCustomer({ city: 'Lyon' }));

    const response = await api.put(`/api/customers/${customer.id}`, { ...customer, city: 'Nice', phone: '' });

    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({ id: customer.id, city: 'Nice', phone: null });
  });

  test('DELETE removes the customer: 204, then 404', async ({ api }) => {
    const customer = await api.createCustomer(buildCustomer());

    const deleted = await api.delete(`/api/customers/${customer.id}`);

    expect(deleted.status()).toBe(204);
    expect((await api.get(`/api/customers/${customer.id}`)).status()).toBe(404);
    expect((await api.delete(`/api/customers/${customer.id}`)).status()).toBe(404);
  });
});

test.describe('search and pages (stable company)', () => {
  test('pages do not overlap and cover every customer', async ({ apiAs }) => {
    const api = await apiAs('stable');
    const ids: number[] = [];
    let totalPages = 1;

    for (let page = 0; page < totalPages; page++) {
      const body = (await (await api.get('/api/customers', { page, size: 10 })).json()) as Page<Customer>;
      totalPages = body.totalPages;
      expect(body.totalElements).toBe(stableCompany.customers);
      ids.push(...body.content.map((c) => c.id));
    }

    expect(totalPages).toBe(3);
    expect(ids).toHaveLength(stableCompany.customers);
    expect(new Set(ids).size).toBe(stableCompany.customers);
  });

  test('search ignores the letter case', async ({ apiAs }) => {
    const api = await apiAs('stable');

    const lower = await api.findCustomers('bluepeak');
    const upper = await api.findCustomers('BLUEPEAK');

    expect(lower.totalElements).toBeGreaterThan(0);
    expect(upper.content).toEqual(lower.content);
  });

  test('the page size is capped at 100 and an unknown sort field falls back to name', async ({ apiAs }) => {
    const api = await apiAs('stable');

    const body = (await (
      await api.get('/api/customers', { size: 5000, sort: 'passwordHash' })
    ).json()) as Page<Customer>;

    expect(body.size).toBe(100);
    const names = body.content.map((c) => c.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
  });
});
