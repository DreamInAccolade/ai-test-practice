import { randomInt, randomUUID } from 'node:crypto';

/**
 * Test data factories. Every call gives valid data with a unique marker, so tests that run
 * in parallel never collide, and a failing test tells you which data it used.
 * Names start with "QA" so they can never be confused with the seed data.
 */
function unique(): string {
  return randomUUID().slice(0, 8);
}

export type CustomerData = {
  name: string;
  email: string;
  phone?: string;
  city?: string;
  country?: string;
  vatNumber?: string;
};

export function buildCustomer(overrides: Partial<CustomerData> = {}): CustomerData {
  const id = unique();
  return {
    name: `QA Customer ${id}`,
    email: `qa-${id}@customer.example`,
    phone: '+33 1 55 50 00 00',
    city: 'Paris',
    country: 'France',
    vatNumber: 'FR12345678901',
    ...overrides,
  };
}

export type ProductData = {
  sku: string;
  name: string;
  unitPrice: number;
  taxRate: number;
  active?: boolean;
};

export function buildProduct(overrides: Partial<ProductData> = {}): ProductData {
  const id = unique().toUpperCase();
  return {
    sku: `QA-${id}`,
    name: `QA Product ${id}`,
    unitPrice: 100,
    taxRate: 20,
    active: true,
    ...overrides,
  };
}

const SKU_CHARACTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

/**
 * Random capitals and digits of an exact length, to build SKUs at the PROD-1 length limits.
 * A 3-character SKU has 46 656 values: collisions between parallel tests are possible but unlikely
 * after the data reset of each run.
 */
export function skuCharacters(length: number): string {
  return Array.from({ length }, () => SKU_CHARACTERS[randomInt(SKU_CHARACTERS.length)]).join('');
}

export type InvoiceLineData = {
  productId: number | null;
  quantity: number;
  description?: string;
  unitPrice?: number;
  taxRate?: number;
};

export type InvoiceData = {
  customerId: number;
  issueDate: string;
  dueDate: string;
  notes?: string;
  lines: InvoiceLineData[];
};

/** A date as YYYY-MM-DD, a number of days from today. */
export function isoDate(offsetDays = 0): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function buildInvoice(
  customerId: number,
  lines: InvoiceLineData[],
  overrides: Partial<InvoiceData> = {},
): InvoiceData {
  return { customerId, issueDate: isoDate(0), dueDate: isoDate(30), lines, ...overrides };
}
