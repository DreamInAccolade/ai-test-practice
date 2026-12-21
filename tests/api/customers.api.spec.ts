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

  test('the name is trimmed and the email is stored in lower case', async ({ api }) => {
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
