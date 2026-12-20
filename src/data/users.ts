/**
 * Demo accounts of the training app. They are synthetic, never real people.
 * The password comes from the environment so that CI can inject it as a secret.
 */
export const PASSWORD = process.env.INVOICELAB_PASSWORD ?? 'Invoice!Lab1';

export const users = {
  /** Admin of Acme Trading, the sandbox company where tests create and change data. */
  admin: { email: 'admin@acme.test', name: 'Alice Admin', tenant: 'Acme Trading', role: 'Admin' },
  /** Accountant of Acme Trading: can do everything except admin-only actions. */
  accountant: {
    email: 'accountant@acme.test',
    name: 'Adam Accountant',
    tenant: 'Acme Trading',
    role: 'Accountant',
  },
  /** Accountant of Umbrella Retail, the stable company. Tests only READ this company. */
  stable: {
    email: 'accountant@umbrella.test',
    name: 'Umar Accountant',
    tenant: 'Umbrella Retail',
    role: 'Accountant',
  },
  /** Admin of Globex Services, a second company used for tenant isolation tests. */
  otherTenant: { email: 'admin@globex.test', name: 'Gina Admin', tenant: 'Globex Services', role: 'Admin' },
} as const;

export type UserKey = keyof typeof users;

/** Where the signed-in browser state of each user is saved by tests/auth.setup.ts. */
export const authFile = (user: UserKey): string => `playwright/.auth/${user}.json`;

/** Facts about the stable company. They never change because no test writes to it. */
export const stableCompany = {
  customers: 23,
  products: 12,
  invoices: 18,
  customerPageSize: 10,
} as const;
