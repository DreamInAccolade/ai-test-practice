import { expect, test } from '../../../src/fixtures/test';
import { buildCustomer } from '../../../src/data/factories';

// Plan: specs/invoice-workflow.md. Rules: INV-1 to INV-4 and INV-9 in docs/requirements.md.

test(
  'create an invoice with two lines and check the totals',
  { tag: '@smoke' },
  async ({ api, invoiceForm, invoiceDetail, nav, page }) => {
    const customer = await api.createCustomer(buildCustomer());
    await invoiceForm.gotoNew();

    await invoiceForm.customer.selectOption({ label: customer.name });
    await invoiceForm.fillLine(1, 'Consulting hour', 3); // 3 x 120.00 at 20%
    await invoiceForm.addLine.click();
    await invoiceForm.fillLine(2, 'Printed guide', 1); // 1 x 24.50 at 5.5%
    await expect(invoiceForm.line(1).total).toHaveText('€360.00');
    await expect(invoiceForm.total).toHaveText('€457.85');
    await invoiceForm.save.click();

    await expect(page).toHaveURL(/\/invoices\/\d+$/);
    await expect(nav.toast).toContainText('created');
    await expect(invoiceDetail.status).toHaveText('Draft');
    await expect(invoiceDetail.customer).toHaveText(customer.name);
    await expect(invoiceDetail.lines).toHaveCount(2);
    // 360.00 + 24.50 = 384.50 net. Tax: 72.00 + 1.35 (1.3475 rounded half up) = 73.35.
    await expect(invoiceDetail.subtotal).toHaveText('€384.50');
    await expect(invoiceDetail.tax).toHaveText('€73.35');
    await expect(invoiceDetail.total).toHaveText('€457.85');
  },
);

test('the form refuses an invoice without customer or product', async ({ invoiceForm, page }) => {
  await invoiceForm.gotoNew();
  // Wait for the customers and products before submitting, so the form is ready.
  await expect(invoiceForm.customerOptions).not.toHaveCount(1);

  await invoiceForm.save.click();

  await expect(invoiceForm.customerRequired).toBeVisible();
  await expect(invoiceForm.productRequired).toBeVisible();
  await expect(page).toHaveURL(/\/invoices\/new$/);
});

test('a line can be removed, but never the last one', async ({ invoiceForm }) => {
  await invoiceForm.gotoNew();
  await expect(invoiceForm.line(1).remove).toBeDisabled();

  await invoiceForm.addLine.click();
  await invoiceForm.fillLine(2, 'Team licence', 2);
  await expect(invoiceForm.subtotal).toHaveText('€598.00');
  await invoiceForm.line(2).remove.click();

  await expect(invoiceForm.subtotal).toHaveText('€0.00');
  await expect(invoiceForm.line(1).remove).toBeDisabled();
});
