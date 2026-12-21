# Conventions for browser tests

```ts
// spec: specs/invoice-cancel.md
import { expect, test } from '../../../src/fixtures/test';
import { buildCustomer, buildInvoice } from '../../../src/data/factories';

test('an accountant cancels a sent invoice', async ({ api, invoiceDetail, nav }) => {
  // Arrange through the API: fast, and not what this test is about.
  const customer = await api.createCustomer(buildCustomer());
  const [product] = (await api.findProducts('CONS-HOUR')).content;
  const invoice = await api.createInvoice(
    buildInvoice(customer.id, [{ productId: product!.id, quantity: 1 }]),
  );
  await api.setInvoiceStatus(invoice.id, 'SENT');

  // Act through the UI: this is the behaviour under test.
  await invoiceDetail.goto(invoice.id);
  await invoiceDetail.action('Cancel invoice').click();

  // Assert what the user gets, then confirm what was saved.
  await expect(invoiceDetail.status).toHaveText('Cancelled');
  await expect(nav.toast).toHaveText(`Invoice ${invoice.number} is now cancelled`);
  expect((await api.getInvoice(invoice.id)).status).toBe('CANCELLED');
});
```

- Another role: `test.use({ storageState: authFile('accountant') })` inside a `test.describe`.
- Read-only checks on exact counts: use the stable company, `test.use({ storageState: authFile('stable') })`.
- Tags: `{ tag: '@smoke' }` for P1 scenarios only.
- Titles describe the result for the user. No "should", no "test that".
