import { expectProblem } from '../../src/api/api-client';
import { buildCustomer, buildInvoice, buildProduct } from '../../src/data/factories';
import { expect, test } from '../../src/fixtures/test';

test.describe('roles', () => {
  test('an accountant cannot delete a customer', async ({ api, apiAs }) => {
    const accountant = await apiAs('accountant');
    const customer = await api.createCustomer(buildCustomer());

    const response = await accountant.delete(`/api/customers/${customer.id}`);

    await expectProblem(response, 403);
    expect((await api.get(`/api/customers/${customer.id}`)).status(), 'the customer must still exist').toBe(
      200,
    );
  });

  test('an accountant can read products but not create, change or delete them', async ({ api, apiAs }) => {
    const accountant = await apiAs('accountant');
    const product = await api.createProduct(buildProduct());

    expect((await accountant.get(`/api/products/${product.id}`)).status()).toBe(200);
    await expectProblem(await accountant.post('/api/products', buildProduct()), 403);
    await expectProblem(
      await accountant.put(`/api/products/${product.id}`, { ...product, unitPrice: 1 }),
      403,
    );
    await expectProblem(await accountant.delete(`/api/products/${product.id}`), 403);
  });

  test('an accountant can create and send an invoice but not delete one', async ({ apiAs }) => {
    const accountant = await apiAs('accountant');
    const customer = await accountant.createCustomer(buildCustomer());
    const [product] = (await accountant.findProducts('CONS-HOUR')).content;

    const invoice = await accountant.createInvoice(
      buildInvoice(customer.id, [{ productId: product!.id, quantity: 1 }]),
    );

    await expectProblem(await accountant.delete(`/api/invoices/${invoice.id}`), 403);
    expect((await accountant.setInvoiceStatus(invoice.id, 'SENT')).status).toBe('SENT');
  });
});

// Tenant isolation is tested at the API level: the UI can never show another company's data
// if the API never returns it. A leak answers 404, not 403, so ids of other companies stay secret.
test.describe('tenant isolation', () => {
  test('a company cannot read, change or delete an invoice of another company', async ({ api, apiAs }) => {
    const other = await apiAs('otherTenant');
    const customer = await api.createCustomer(buildCustomer());
    const [product] = (await api.findProducts('CONS-HOUR')).content;
    const invoice = await api.createInvoice(
      buildInvoice(customer.id, [{ productId: product!.id, quantity: 1 }]),
    );

    await expectProblem(await other.get(`/api/invoices/${invoice.id}`), 404);
    await expectProblem(
      await other.patch(`/api/invoices/${invoice.id}/status`, { status: 'CANCELLED' }),
      404,
    );
    await expectProblem(await other.delete(`/api/invoices/${invoice.id}`), 404);
    expect((await api.getInvoice(invoice.id)).status).toBe('DRAFT');
  });

  test('a company cannot read or change a customer of another company', async ({ api, apiAs }) => {
    const other = await apiAs('otherTenant');
    const customer = await api.createCustomer(buildCustomer());

    await expectProblem(await other.get(`/api/customers/${customer.id}`), 404);
    await expectProblem(await other.put(`/api/customers/${customer.id}`, buildCustomer()), 404);
    await expectProblem(await other.delete(`/api/customers/${customer.id}`), 404);
  });

  test('lists and search only return the own company', async ({ api, apiAs }) => {
    const other = await apiAs('otherTenant');
    const customer = await api.createCustomer(buildCustomer());

    expect((await other.findCustomers(customer.name)).totalElements).toBe(0);
    expect((await api.findCustomers(customer.name)).totalElements).toBe(1);
  });

  test('an invoice cannot use a customer or product of another company', async ({ api, apiAs }) => {
    const other = await apiAs('otherTenant');
    const foreignCustomer = await other.createCustomer(buildCustomer());
    const [ownProduct] = (await api.findProducts('CONS-HOUR')).content;

    const response = await api.post(
      '/api/invoices',
      buildInvoice(foreignCustomer.id, [{ productId: ownProduct!.id, quantity: 1 }]),
    );

    expect((await expectProblem(response, 400)).errors).toEqual({ customerId: 'Customer not found' });
  });

  test('the same email may exist in two companies', async ({ api, apiAs }) => {
    const other = await apiAs('otherTenant');
    const data = buildCustomer();

    await api.createCustomer(data);
    const response = await other.post('/api/customers', data);

    expect(response.status()).toBe(201);
  });
});
