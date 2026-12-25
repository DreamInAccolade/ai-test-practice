import {
  ApiClient,
  Customer,
  Invoice,
  InvoiceStatus,
  Problem,
  Product,
  expectProblem,
} from '../../src/api/api-client';
import { Contract } from '../../src/api/contract';
import { buildCustomer, buildInvoice, buildProduct, isoDate } from '../../src/data/factories';
import { expect, test } from '../../src/fixtures/test';

let customer: Customer;
let products: Record<string, Product>;
let contract: Contract;

test.beforeAll(async ({ request }) => {
  contract = await Contract.load(request);
});

async function productsBySku(api: ApiClient): Promise<Record<string, Product>> {
  const page = await api.findProducts('');
  return Object.fromEntries(page.content.map((p) => [p.sku, p]));
}

test.beforeEach(async ({ api }) => {
  customer = await api.createCustomer(buildCustomer());
  products = await productsBySku(api);
});

test.describe('totals', () => {
  test('the server computes net, tax and total per line', { tag: '@smoke' }, async ({ api }) => {
    const response = await api.post(
      '/api/invoices',
      buildInvoice(customer.id, [
        { productId: products['CONS-HOUR']!.id, quantity: 3 }, // 3 x 120.00 at 20%
        { productId: products['EBOOK-QA']!.id, quantity: 2 }, // 2 x 14.99 at 5.5%
      ]),
    );

    expect(response.status()).toBe(201);
    const invoice = (await response.json()) as Invoice;
    expect(invoice.status).toBe('DRAFT');
    expect(invoice.number).toMatch(/^INV-\d{4}-\d{4}$/);
    expect(invoice.lines.map((l) => [l.lineNet, l.lineTax])).toEqual([
      [360, 72],
      [29.98, 1.65], // 1.6489 rounds to 1.65
    ]);
    expect(invoice).toMatchObject({ subtotal: 389.98, taxTotal: 73.65, total: 463.63 });
  });

  // Rounding is where money bugs hide. Each row is a boundary: the tax ends in exactly half a cent or just beside it.
  const roundingCases = [
    { sku: 'BOOK-GUIDE', quantity: 1, net: 24.5, tax: 1.35 }, // 1.3475 -> half up
    { sku: 'HOST-BASIC', quantity: 1, net: 19.99, tax: 4.0 }, // 3.998
    { sku: 'DOMAIN-YR', quantity: 3, net: 37.47, tax: 7.49 }, // 7.494 -> down
    { sku: 'TRAIN-SEAT', quantity: 4, net: 1399.96, tax: 279.99 }, // 279.992
  ];

  for (const { sku, quantity, net, tax } of roundingCases) {
    test(`tax of ${quantity} x ${sku} is rounded half up to ${tax}`, async ({ api }) => {
      const invoice = await api.createInvoice(
        buildInvoice(customer.id, [{ productId: products[sku]!.id, quantity }]),
      );

      expect(invoice.subtotal).toBe(net);
      expect(invoice.taxTotal).toBe(tax);
      expect(invoice.total).toBeCloseTo(net + tax, 2);
    });
  }

  test('a line without product uses its own description, price and tax rate', async ({ api }) => {
    const invoice = await api.createInvoice(
      buildInvoice(customer.id, [
        { productId: null, quantity: 2, description: 'Travel costs', unitPrice: 80.25, taxRate: 10 },
      ]),
    );

    expect(invoice.lines[0]).toMatchObject({ description: 'Travel costs', lineNet: 160.5, lineTax: 16.05 });
  });

  test('an invoice keeps its price when the product price changes later', async ({ api }) => {
    const product = await api.createProduct(buildProduct({ unitPrice: 50 }));
    const invoice = await api.createInvoice(
      buildInvoice(customer.id, [{ productId: product.id, quantity: 1 }]),
    );

    await api.put(`/api/products/${product.id}`, { ...product, unitPrice: 75 });

    expect((await api.getInvoice(invoice.id)).total).toBe(60);
  });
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

  // INV-5: "A draft can be sent or cancelled. A sent invoice can be paid or cancelled."
  const cancellableStates: { title: string; status: InvoiceStatus; moves: InvoiceStatus[] }[] = [
    { title: 'a draft invoice', status: 'DRAFT', moves: [] },
    { title: 'a sent invoice', status: 'SENT', moves: ['SENT'] },
  ];

  for (const { title, status, moves } of cancellableStates) {
    test(`${title} can be cancelled`, async ({ api }) => {
      for (const move of moves) await api.setInvoiceStatus(invoice.id, move);
      expect((await api.getInvoice(invoice.id)).status, `precondition: ${status}`).toBe(status);

      const response = await api.patch(`/api/invoices/${invoice.id}/status`, { status: 'CANCELLED' });

      expect(response.status()).toBe(200);
      const cancelled = (await response.json()) as Invoice;
      expect(cancelled.status).toBe('CANCELLED');
      contract.expectMatches('InvoiceResponse', cancelled);
      expect((await api.getInvoice(invoice.id)).status).toBe('CANCELLED');
    });
  }

  test('a paid invoice cannot be cancelled', async ({ api }) => {
    await api.setInvoiceStatus(invoice.id, 'SENT');
    const paid = await api.setInvoiceStatus(invoice.id, 'PAID');

    const response = await api.patch(`/api/invoices/${invoice.id}/status`, { status: 'CANCELLED' });

    await expectProblem(response, 409);
    // INV-5: paid is final, so the refusal must leave the invoice as it was.
    expect(await api.getInvoice(invoice.id)).toMatchObject({
      status: 'PAID',
      paidDate: paid.paidDate,
      total: paid.total,
    });
  });

  test('a cancelled invoice is final: no status change, no edit, no delete', async ({ api }) => {
    await api.setInvoiceStatus(invoice.id, 'SENT');
    await api.setInvoiceStatus(invoice.id, 'CANCELLED');
    const baseline = await api.getInvoice(invoice.id);
    const body = buildInvoice(customer.id, [{ productId: products['CONS-HOUR']!.id, quantity: 99 }]);

    // INV-5: cancelled is final. Soft checks so that every forbidden move is reported, not only the first.
    for (const target of ['DRAFT', 'SENT', 'PAID'] as const) {
      const response = await api.patch(`/api/invoices/${invoice.id}/status`, { status: target });
      expect.soft(response.status(), `CANCELLED to ${target} is refused`).toBe(409);
      expect
        .soft(response.headers()['content-type'], `CANCELLED to ${target} answers a problem`)
        .toContain('application/problem+json');
      const problem = (await response.json().catch(() => null)) as Problem | null;
      expect.soft(problem?.status, `problem status of CANCELLED to ${target}`).toBe(409);
      expect.soft(problem?.detail, `problem detail names ${target}`).toContain(target);
    }

    // INV-6: only a draft can be edited, only a draft is deleted.
    await expectProblem(await api.put(`/api/invoices/${invoice.id}`, body), 409);
    await expectProblem(await api.delete(`/api/invoices/${invoice.id}`), 409);

    // The refusals must also leave the invoice untouched.
    expect(await api.getInvoice(invoice.id)).toMatchObject({ status: 'CANCELLED', total: baseline.total });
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
