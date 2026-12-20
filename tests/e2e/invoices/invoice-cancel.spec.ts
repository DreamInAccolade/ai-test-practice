// spec: specs/invoice-cancel.md
import { expect, test } from '../../../src/fixtures/test';
import { buildCustomer, buildInvoice } from '../../../src/data/factories';

// Rule INV-5: a draft or a sent invoice can be cancelled, and cancelled is final.
// The rule itself is proven at API level. Here: what the user sees and can still do.
test('cancelling a sent invoice makes it final on screen', async ({
  api,
  invoiceDetail,
  invoicesPage,
  nav,
}) => {
  const customer = await api.createCustomer(buildCustomer());
  const [product] = (await api.findProducts('CONS-HOUR')).content;
  const invoice = await api.createInvoice(
    buildInvoice(customer.id, [{ productId: product!.id, quantity: 1 }]),
  );
  await api.setInvoiceStatus(invoice.id, 'SENT');
  await invoiceDetail.goto(invoice.id);
  await expect(invoiceDetail.status).toHaveText('Sent');

  await invoiceDetail.action('Cancel invoice').click();

  await expect(invoiceDetail.status).toHaveText('Cancelled');
  await expect(nav.toast).toHaveText(`Invoice ${invoice.number} is now cancelled`);
  for (const name of ['Edit', 'Mark as sent', 'Mark as paid', 'Cancel invoice', 'Delete'] as const) {
    await expect(invoiceDetail.action(name)).toBeHidden();
  }
  await expect(invoiceDetail.total).toHaveText('€144.00'); // 1 x 120.00 + 20%: cancelling keeps the amounts
  expect((await api.getInvoice(invoice.id)).status).toBe('CANCELLED');

  await invoicesPage.goto();
  await invoicesPage.search.fill(invoice.number);
  await invoicesPage.filterByStatus('Cancelled');
  await expect(invoicesPage.row(invoice.number)).toContainText('Cancelled');
});
