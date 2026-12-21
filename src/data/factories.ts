import { randomUUID } from 'node:crypto';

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
