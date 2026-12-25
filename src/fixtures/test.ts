import { test as base, expect } from '@playwright/test';
import { ApiClient, login } from '../api/api-client';
import { UserKey } from '../data/users';
import { CustomerFormPage } from '../pages/customer-form.page';
import { CustomersPage } from '../pages/customers.page';
import { DashboardPage } from '../pages/dashboard.page';
import { InvoiceDetailPage } from '../pages/invoice-detail.page';
import { InvoiceFormPage } from '../pages/invoice-form.page';
import { InvoicesPage } from '../pages/invoices.page';
import { LoginPage } from '../pages/login.page';
import { NavBar } from '../pages/nav-bar';
import { ProductFormPage } from '../pages/product-form.page';
import { ProductsPage } from '../pages/products.page';

interface TestFixtures {
  loginPage: LoginPage;
  nav: NavBar;
  dashboardPage: DashboardPage;
  customersPage: CustomersPage;
  customerForm: CustomerFormPage;
  invoicesPage: InvoicesPage;
  invoiceForm: InvoiceFormPage;
  invoiceDetail: InvoiceDetailPage;
  productsPage: ProductsPage;
  productForm: ProductFormPage;
  /** API client signed in as the Acme admin. Use it to arrange data fast, without the UI. */
  api: ApiClient;
  /** API client for any demo user, for role and tenant tests. */
  apiAs: (user: UserKey) => Promise<ApiClient>;
}

interface WorkerFixtures {
  /** One API login per user and per worker, instead of one per test. */
  tokens: Map<UserKey, string>;
}

export const test = base.extend<TestFixtures, WorkerFixtures>({
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  nav: async ({ page }, use) => use(new NavBar(page)),
  dashboardPage: async ({ page }, use) => use(new DashboardPage(page)),
  customersPage: async ({ page }, use) => use(new CustomersPage(page)),
  customerForm: async ({ page }, use) => use(new CustomerFormPage(page)),
  invoicesPage: async ({ page }, use) => use(new InvoicesPage(page)),
  invoiceForm: async ({ page }, use) => use(new InvoiceFormPage(page)),
  invoiceDetail: async ({ page }, use) => use(new InvoiceDetailPage(page)),
  productsPage: async ({ page }, use) => use(new ProductsPage(page)),
  productForm: async ({ page }, use) => use(new ProductFormPage(page)),

  tokens: [async ({}, use) => use(new Map()), { scope: 'worker' }],

  apiAs: async ({ request, tokens }, use) => {
    await use(async (user) => {
      let token = tokens.get(user);
      if (!token) {
        token = await login(request, user);
        tokens.set(user, token);
      }
      return new ApiClient(request, token);
    });
  },

  api: async ({ apiAs }, use) => use(await apiAs('admin')),
});

export { expect };
