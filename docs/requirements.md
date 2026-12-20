# InvoiceLab requirements

The business rules the tests are written against. Every test plan in `specs/` names the rules it covers.
When the application and this document disagree, the application has a defect, or the rule changed and this
document must be updated first. A test never takes its expected result from the screen.

## Sign in and roles

- **AUTH-1** A user signs in with an email and a password. A wrong email or password gives the same message:
  "Invalid email or password."
- **AUTH-2** Every page except the login page needs a signed-in user. A visitor is sent to the login page.
  Signing out ends the session: after it, the pages need a new sign in.
- **AUTH-3** Two roles exist. An **admin** can do everything in the company. An **accountant** can do
  everything except deleting customers and invoices, and creating, editing or deleting products.
- **AUTH-4** A user only sees and changes the data of their own company. The data of another company
  answers "not found".

## Customers

- **CUS-1** A customer needs a name (at most 120 characters) and a valid email. Phone, city, country and
  VAT number are optional.
- **CUS-2** The name is trimmed and the email is stored in lower case. An email is used only once per company.
- **CUS-3** The list shows ten customers per page, sorted by name. Search matches the name, the email and the
  city, whatever the letter case.
- **CUS-4** Only an admin deletes a customer, after a confirmation. A customer with invoices cannot be deleted.

## Products

- **PROD-1** A product has a SKU (capital letters, digits and dashes, 3 to 20 characters), a name (at most
  120 characters), a unit price that is not negative, with at most 2 decimals, and a tax rate between 0 and 100.
  A new product is active unless it says otherwise.
- **PROD-2** A SKU is used only once per company.
- **PROD-3** Only an admin creates, edits or deletes a product (see AUTH-3). An accountant sees the list,
  without the actions.
- **PROD-4** The list shows ten products per page, sorted by name. Search matches the name and the SKU.
- **PROD-5** Only active products can be chosen on an invoice form. An inactive product stays on the invoices
  that already use it.

## Invoices

- **INV-1** A new invoice is a **draft**. It gets a number like `INV-2026-0001`, counting up per company
  and per year of the issue date.
- **INV-2** An invoice needs a customer, an issue date, a due date that is not before the issue date, and at
  least one line.
- **INV-3** A line has a quantity, and either a product or its own description, unit price and tax rate.
  The form always asks for a product: a line without product exists only in the API. The quantity is at least 1. A line with a product takes the price and the tax rate of the product at that moment and
  keeps them when the product changes later, as long as the invoice is not saved again. Saving a draft again
  takes the current price and tax rate of each product.
- **INV-4** Totals. Line net = unit price x quantity. Line tax = line net x tax rate, rounded half up to the
  cent, **per line**. Subtotal = sum of the line nets. Tax = sum of the line taxes. Total = subtotal + tax.
  Example: 1 x Printed guide at 24.50 with 5.5% tax gives 1.3475, so the tax is 1.35.
- **INV-5** Life cycle. A draft can be sent or cancelled. A sent invoice can be paid or cancelled. Paid and
  cancelled are final.
- **INV-6** Only a draft can be edited. Only an admin deletes an invoice, and only a draft.
- **INV-7** A sent invoice whose due date has passed is shown as overdue.
- **INV-8** The list is searched by invoice number or customer name, and filtered by status.
- **INV-9** The invoice form shows the subtotal, the tax and the total while the user fills it. The form
  always keeps at least one line.

## Dashboard

- **DASH-1** The dashboard shows the paid revenue, the outstanding amount, the number of overdue invoices and
  the numbers of customers and invoices of the company, and the most recent invoices.
