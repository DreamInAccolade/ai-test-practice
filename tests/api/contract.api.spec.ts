import { Contract } from '../../src/api/contract';
import { buildCustomer, buildInvoice } from '../../src/data/factories';
import { expect, test } from '../../src/fixtures/test';

// Contract tests: real answers are validated against the schemas of the published OpenAPI document.
// They catch a renamed field, a changed type or a missing property before any consumer breaks.
let contract: Contract;

test.beforeAll(async ({ request }) => {
  contract = await Contract.load(request);
});

test('the OpenAPI document describes every resource', async ({ request }) => {
  const document = await (await request.get('/v3/api-docs')).json();

  expect(document.openapi).toMatch(/^3\.1\./);
  expect(Object.keys(document.paths)).toEqual(
    expect.arrayContaining([
      '/api/auth/login',
      '/api/customers',
      '/api/products',
      '/api/invoices',
      '/api/invoices/{id}/status',
      '/api/dashboard',
    ]),
  );
});

test('customer answers match the contract', async ({ api }) => {
  const customer = await api.createCustomer(buildCustomer());

  contract.expectMatches('CustomerResponse', customer);
  contract.expectMatches('PageResponseCustomerResponse', await api.findCustomers(customer.name));
});

test('product answers match the contract', async ({ api }) => {
  contract.expectMatches('PageResponseProductResponse', await api.findProducts(''));
});

test('invoice answers match the contract in every status', async ({ api }) => {
  const customer = await api.createCustomer(buildCustomer({ phone: undefined, vatNumber: undefined }));
  const [product] = (await api.findProducts('CONS-HOUR')).content;
  const draft = await api.createInvoice(
    buildInvoice(customer.id, [
      { productId: product!.id, quantity: 1 },
      { productId: null, quantity: 1, description: 'Free text line', unitPrice: 10, taxRate: 0 },
    ]),
  );

  contract.expectMatches('InvoiceResponse', draft);
  contract.expectMatches('InvoiceResponse', await api.setInvoiceStatus(draft.id, 'SENT'));
  contract.expectMatches('InvoiceResponse', await api.setInvoiceStatus(draft.id, 'PAID'));
  contract.expectMatches(
    'PageResponseInvoiceSummary',
    await (await api.get('/api/invoices', { size: 5 })).json(),
  );
});

test('the dashboard answer matches the contract', async ({ api }) => {
  contract.expectMatches('DashboardResponse', await (await api.get('/api/dashboard')).json());
});

test('the contract check itself fails on a wrong answer', () => {
  // A test of the test: proves that the validator is not silently accepting everything.
  expect(() => contract.expectMatches('CustomerResponse', { id: 'not-a-number', name: 'x' })).toThrow();
});
