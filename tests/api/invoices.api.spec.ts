import { ApiClient, Customer, Invoice, Product, expectProblem } from '../../src/api/api-client';
import { buildCustomer, buildInvoice, isoDate } from '../../src/data/factories';
import { expect, test } from '../../src/fixtures/test';

let customer: Customer;
let products: Record<string, Product>;

async function productsBySku(api: ApiClient): Promise<Record<string, Product>> {
  const page = await api.findProducts('');
  return Object.fromEntries(page.content.map((p) => [p.sku, p]));
}

test.beforeEach(async ({ api }) => {
  customer = await api.createCustomer(buildCustomer());
  products = await productsBySku(api);
});

test.describe('validation errors', () => {
  for (const quantity of [0, -1]) {
    test(`a quantity of ${quantity} is refused`, async ({ api }) => {
      const response = await api.post(
        '/api/invoices',
        buildInvoice(customer.id, [{ productId: products['CONS-HOUR']!.id, quantity }]),
      );

      const problem = await expectProblem(response, 400);
      expect(problem.errors).toEqual({ 'lines[0].quantity': 'Quantity must be at least 1' });
    });
  }

  test('an invoice needs at least one line', async ({ api }) => {
    const problem = await expectProblem(await api.post('/api/invoices', buildInvoice(customer.id, [])), 400);

    expect(problem.errors).toEqual({ lines: 'Add at least one line' });
  });

  test('the due date cannot be before the issue date', async ({ api }) => {
    const response = await api.post(
      '/api/invoices',
      buildInvoice(customer.id, [{ productId: products['CONS-HOUR']!.id, quantity: 1 }], {
        issueDate: isoDate(0),
        dueDate: isoDate(-1),
      }),
    );

    expect((await expectProblem(response, 400)).errors).toEqual({
      dueDate: 'Due date cannot be before the issue date',
    });
  });

  test('an unknown customer or product is refused', async ({ api }) => {
    const response = await api.post(
      '/api/invoices',
      buildInvoice(99999999, [{ productId: 99999999, quantity: 1 }]),
    );

    expect((await expectProblem(response, 400)).errors).toEqual({
      customerId: 'Customer not found',
      'lines[0].productId': 'Product not found',
    });
  });

  test('an unknown status value answers 400', async ({ api }) => {
    const invoice = await api.createInvoice(
      buildInvoice(customer.id, [{ productId: products['CONS-HOUR']!.id, quantity: 1 }]),
    );

    await expectProblem(await api.patch(`/api/invoices/${invoice.id}/status`, { status: 'REFUNDED' }), 400);
  });
});

test.describe('status life cycle', () => {
  let invoice: Invoice;

  test.beforeEach(async ({ api }) => {
    invoice = await api.createInvoice(
      buildInvoice(customer.id, [{ productId: products['CONS-HOUR']!.id, quantity: 1 }]),
    );
  });

  test('DRAFT to SENT to PAID sets the paid date', async ({ api }) => {
    const sent = await api.setInvoiceStatus(invoice.id, 'SENT');
    expect(sent).toMatchObject({ status: 'SENT', paidDate: null });

    const paid = await api.setInvoiceStatus(invoice.id, 'PAID');
    expect(paid.status).toBe('PAID');
    // "Today" is the date of the server, which may run in another time zone than the tests.
    expect([isoDate(-1), isoDate(0), isoDate(1)]).toContain(paid.paidDate);
  });

  test('a draft cannot be paid directly', async ({ api }) => {
    const response = await api.patch(`/api/invoices/${invoice.id}/status`, { status: 'PAID' });

    expect((await expectProblem(response, 409)).detail).toBe('An invoice cannot go from DRAFT to PAID.');
  });

  test('a paid invoice is final: no status change, no edit, no delete', async ({ api }) => {
    await api.setInvoiceStatus(invoice.id, 'SENT');
    await api.setInvoiceStatus(invoice.id, 'PAID');
    const body = buildInvoice(customer.id, [{ productId: products['CONS-HOUR']!.id, quantity: 99 }]);

    await expectProblem(await api.patch(`/api/invoices/${invoice.id}/status`, { status: 'DRAFT' }), 409);
    await expectProblem(await api.put(`/api/invoices/${invoice.id}`, body), 409);
    await expectProblem(await api.delete(`/api/invoices/${invoice.id}`), 409);

    // The refusals must also leave the invoice untouched.
    expect(await api.getInvoice(invoice.id)).toMatchObject({ status: 'PAID', total: invoice.total });
  });

  test('a sent invoice past its due date is reported as overdue', async ({ api }) => {
    const late = await api.createInvoice(
      buildInvoice(customer.id, [{ productId: products['CONS-HOUR']!.id, quantity: 1 }], {
        issueDate: isoDate(-40),
        dueDate: isoDate(-10),
      }),
    );
    expect(late.overdue, 'a draft is never overdue').toBe(false);

    const sent = await api.setInvoiceStatus(late.id, 'SENT');

    expect(sent.overdue).toBe(true);
  });

  test('the list filters by status and customer', async ({ api }) => {
    await api.setInvoiceStatus(invoice.id, 'SENT');

    const sent = await (await api.get('/api/invoices', { customerId: customer.id, status: 'SENT' })).json();
    const drafts = await (
      await api.get('/api/invoices', { customerId: customer.id, status: 'DRAFT' })
    ).json();

    expect(sent.content.map((i: Invoice) => i.id)).toEqual([invoice.id]);
    expect(drafts.totalElements).toBe(0);
  });
});
