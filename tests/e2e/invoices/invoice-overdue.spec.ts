// spec: specs/overdue-invoices.md
import { expect, test } from '../../../src/fixtures/test';
import { buildCustomer, buildInvoice, isoDate } from '../../../src/data/factories';

// Rule INV-7: a sent invoice whose due date has passed is shown as overdue.
// The due date is 10 days ago, far from the boundary: "today" is the date of the server.
test.describe('with a sent invoice that was due 10 days ago', () => {
  let invoiceId: number;
  let invoiceNumber: string;

  test.beforeEach(async ({ api }) => {
    const customer = await api.createCustomer(buildCustomer());
    const [product] = (await api.findProducts('CONS-HOUR')).content;
    const invoice = await api.createInvoice(
      buildInvoice(customer.id, [{ productId: product!.id, quantity: 1 }], {
        issueDate: isoDate(-40),
        dueDate: isoDate(-10),
      }),
    );
    await api.setInvoiceStatus(invoice.id, 'SENT');
    invoiceId = invoice.id;
    invoiceNumber = invoice.number;
  });

  test('the invoice is marked Overdue in the list and on its page', async ({
    invoicesPage,
    invoiceDetail,
  }) => {
    await invoicesPage.goto();
    await invoicesPage.search.fill(invoiceNumber);

    await expect(invoicesPage.rows).toHaveCount(1);
    await expect(invoicesPage.row(invoiceNumber)).toContainText('Sent');
    await expect(invoicesPage.overdueBadge(invoiceNumber)).toBeVisible();

    await invoicesPage.open(invoiceNumber);
    await expect(invoiceDetail.heading).toHaveText(`Invoice ${invoiceNumber}`);
    await expect(invoiceDetail.status).toHaveText('Sent');
    await expect(invoiceDetail.overdueBadge).toBeVisible();
  });

  test('paying an overdue invoice removes the Overdue mark', async ({ invoicesPage, invoiceDetail, api }) => {
    await invoiceDetail.goto(invoiceId);
    await expect(invoiceDetail.overdueBadge).toBeVisible();

    await invoiceDetail.action('Mark as paid').click();

    await expect(invoiceDetail.status).toHaveText('Paid');
    await expect(invoiceDetail.overdueBadge).toBeHidden();
    expect(await api.getInvoice(invoiceId)).toMatchObject({ status: 'PAID', overdue: false });

    await invoicesPage.goto();
    await invoicesPage.search.fill(invoiceNumber);
    await expect(invoicesPage.row(invoiceNumber)).toContainText('Paid');
    await expect(invoicesPage.overdueBadge(invoiceNumber)).toBeHidden();
  });
});
