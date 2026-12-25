import { expect, test } from '../../../src/fixtures/test';
import { buildCustomer, buildInvoice } from '../../../src/data/factories';

// Plan: specs/invoice-workflow.md. Rules: INV-1 to INV-9 in docs/requirements.md.
// Slow UI steps that are not under test are replaced by API calls.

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

// Plan: specs/invoice-lifecycle.md. Generated from the plan, then moved to the page objects and reviewed.
test.describe('with a draft invoice created through the API', () => {
  let invoiceId: number;
  let invoiceNumber: string;

  test.beforeEach(async ({ api }) => {
    const customer = await api.createCustomer(buildCustomer());
    const [product] = (await api.findProducts('DEV-DAY')).content;
    const invoice = await api.createInvoice(
      buildInvoice(customer.id, [{ productId: product!.id, quantity: 2 }]),
    );
    invoiceId = invoice.id;
    invoiceNumber = invoice.number;
  });

  test('a draft goes to sent, then to paid', async ({ invoiceDetail, nav, api }) => {
    await invoiceDetail.goto(invoiceId);
    await expect(invoiceDetail.heading).toHaveText(`Invoice ${invoiceNumber}`);

    await invoiceDetail.action('Mark as sent').click();
    await expect(invoiceDetail.status).toHaveText('Sent');
    await expect(invoiceDetail.action('Edit')).toBeHidden();

    await invoiceDetail.action('Mark as paid').click();
    await expect(invoiceDetail.status).toHaveText('Paid');
    await expect(nav.toast).toHaveText(`Invoice ${invoiceNumber} is now paid`);
    await expect(invoiceDetail.action('Cancel invoice')).toBeHidden();

    expect((await api.getInvoice(invoiceId)).status).toBe('PAID');
  });

  test('a draft can be edited and the total follows', async ({ invoiceDetail, invoiceForm, page }) => {
    await invoiceDetail.goto(invoiceId);
    await expect(invoiceDetail.total).toHaveText('€1,536.00'); // 2 x 640.00 + 20%

    await invoiceDetail.action('Edit').click();
    await expect(invoiceForm.line(1).quantity).toHaveValue('2');
    await invoiceForm.line(1).quantity.fill('3');
    await invoiceForm.save.click();

    await expect(page).toHaveURL(new RegExp(`/invoices/${invoiceId}$`));
    await expect(invoiceDetail.total).toHaveText('€2,304.00');
  });

  test('an admin deletes a draft', async ({ invoiceDetail, invoicesPage, nav, api, page }) => {
    await invoiceDetail.goto(invoiceId);

    await invoiceDetail.action('Delete').click();

    await expect(page).toHaveURL(/\/invoices$/);
    await expect(nav.toast).toHaveText(`Invoice ${invoiceNumber} deleted`);
    await expect(invoicesPage.heading).toBeVisible();
    expect((await api.get(`/api/invoices/${invoiceId}`)).status()).toBe(404);
  });

  // Plan: specs/invoice-cancellation.md, scenario 1.1 (INV-5, INV-6). No toast, amount or dashboard check:
  // open questions 4 and 6 of the plan.
  test('a user cancels a sent invoice from its page and is offered no further action', async ({
    invoiceDetail,
    api,
  }) => {
    await api.setInvoiceStatus(invoiceId, 'SENT');
    await invoiceDetail.goto(invoiceId);
    await expect(invoiceDetail.status).toHaveText('Sent');

    await invoiceDetail.action('Cancel invoice').click();

    await expect(invoiceDetail.status).toHaveText('Cancelled');
    await expect(invoiceDetail.action('Mark as paid')).toBeHidden();
    await expect(invoiceDetail.action('Cancel invoice')).toBeHidden();
    await expect(invoiceDetail.action('Edit')).toBeHidden();
    await expect(invoiceDetail.action('Delete')).toBeHidden();
    expect((await api.getInvoice(invoiceId)).status).toBe('CANCELLED');
  });

  test('the list finds the invoice by number and filters by status', async ({ invoicesPage, api }) => {
    await api.setInvoiceStatus(invoiceId, 'SENT');
    await invoicesPage.goto();

    await invoicesPage.search.fill(invoiceNumber);
    await expect(invoicesPage.rows).toHaveCount(1);
    await expect(invoicesPage.row(invoiceNumber)).toContainText('Sent');

    await invoicesPage.filterByStatus('Draft');
    await expect(invoicesPage.emptyMessage).toBeVisible();

    await invoicesPage.filterByStatus('Sent');
    await expect(invoicesPage.row(invoiceNumber)).toBeVisible();
  });
});
