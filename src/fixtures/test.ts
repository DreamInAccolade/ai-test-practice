import { test as base, expect } from '@playwright/test';
import { CustomersPage } from '../pages/customers.page';
import { DashboardPage } from '../pages/dashboard.page';
import { LoginPage } from '../pages/login.page';
import { NavBar } from '../pages/nav-bar';

interface TestFixtures {
  loginPage: LoginPage;
  nav: NavBar;
  dashboardPage: DashboardPage;
  customersPage: CustomersPage;
}

export const test = base.extend<TestFixtures>({
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  nav: async ({ page }, use) => use(new NavBar(page)),
  dashboardPage: async ({ page }, use) => use(new DashboardPage(page)),
  customersPage: async ({ page }, use) => use(new CustomersPage(page)),
});

export { expect };
