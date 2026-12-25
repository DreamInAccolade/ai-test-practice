import { ProductData, buildProduct, skuCharacters } from './factories';

/**
 * Datasets for the PROD-1 rules (plan specs/product-management.md, scenarios 1.1 to 1.3).
 * Values are constant; only the unique marker of the SKU and the name varies, so parallel tests never collide.
 * Each invalid row breaks exactly one rule, and names the one field that must be in error.
 */

/** A product body as sent: may lack a field or carry a wrong type, which ProductData cannot express. */
export type ProductBody = Record<string, unknown>;

function withoutField(field: keyof ProductData): ProductBody {
  const body: ProductBody = { ...buildProduct() };
  delete body[field];
  return body;
}

/** A unique name of an exact length, starting with the factory's "QA Product <id>". */
function nameOfLength(length: number): string {
  const { name } = buildProduct();
  return name.padEnd(length, 'x');
}

export interface ValidProductRow {
  title: string;
  build: () => ProductData;
}

/** Scenario 1.1: each field at a limit that PROD-1 accepts. */
export const validProductRows: ValidProductRow[] = [
  { title: 'a SKU of 3 characters (minimum length)', build: () => buildProduct({ sku: skuCharacters(3) }) },
  {
    title: 'a SKU of 20 characters with capitals, digits and a dash (maximum length)',
    build: () => buildProduct({ sku: `QA-${skuCharacters(15)}-9` }),
  },
  {
    title: 'a name of 120 characters (maximum length)',
    build: () => buildProduct({ name: nameOfLength(120) }),
  },
  { title: 'a unit price of 0 (not negative includes 0)', build: () => buildProduct({ unitPrice: 0 }) },
  { title: 'a unit price of 0.01 (2 decimals)', build: () => buildProduct({ unitPrice: 0.01 }) },
  { title: 'a unit price of 24.50 (2 decimals)', build: () => buildProduct({ unitPrice: 24.5 }) },
  { title: 'a tax rate of 5.5 (a decimal rate, as the seed)', build: () => buildProduct({ taxRate: 5.5 }) },
  // Tax rate 0 and 100: not written until open question 1 of the plan is answered.
];

export interface InvalidProductRow {
  title: string;
  build: () => ProductBody;
  field: keyof ProductData;
}

/** Scenario 1.2: one broken PROD-1 rule per row. Wording of the message: open question 5, not asserted. */
export const invalidProductRows: InvalidProductRow[] = [
  { title: 'a SKU of 2 characters', build: () => buildProduct({ sku: skuCharacters(2) }), field: 'sku' },
  {
    title: 'a SKU of 21 characters',
    build: () => buildProduct({ sku: `QA-${skuCharacters(16)}-9` }),
    field: 'sku',
  },
  {
    title: 'a SKU in lower-case letters',
    build: () => buildProduct({ sku: `qa-${skuCharacters(8).toLowerCase()}` }),
    field: 'sku',
  },
  {
    title: 'a SKU with a space inside',
    build: () => buildProduct({ sku: `QA ${skuCharacters(8)}` }),
    field: 'sku',
  },
  {
    title: 'a SKU with an underscore',
    build: () => buildProduct({ sku: `QA_${skuCharacters(8)}` }),
    field: 'sku',
  },
  {
    title: 'a SKU with an accented letter',
    build: () => buildProduct({ sku: `QA-É${skuCharacters(8)}` }),
    field: 'sku',
  },
  { title: 'an empty SKU', build: () => buildProduct({ sku: '' }), field: 'sku' },
  { title: 'no SKU', build: () => withoutField('sku'), field: 'sku' },
  {
    title: 'a name of 121 characters',
    build: () => buildProduct({ name: nameOfLength(121) }),
    field: 'name',
  },
  { title: 'a unit price of -0.01', build: () => buildProduct({ unitPrice: -0.01 }), field: 'unitPrice' },
  {
    title: 'a unit price with 3 decimals (10.005)',
    build: () => buildProduct({ unitPrice: 10.005 }),
    field: 'unitPrice',
  },
  { title: 'no unit price', build: () => withoutField('unitPrice'), field: 'unitPrice' },
  {
    title: 'a unit price that is a string',
    build: () => ({ ...buildProduct(), unitPrice: 'ten' }),
    field: 'unitPrice',
  },
  { title: 'a tax rate of -0.01', build: () => buildProduct({ taxRate: -0.01 }), field: 'taxRate' },
  { title: 'a tax rate of 100.01', build: () => buildProduct({ taxRate: 100.01 }), field: 'taxRate' },
  { title: 'no tax rate', build: () => withoutField('taxRate'), field: 'taxRate' },
  {
    title: 'a tax rate that is a string',
    build: () => ({ ...buildProduct(), taxRate: 'twenty' }),
    field: 'taxRate',
  },
];

export interface InvalidEditRow {
  title: string;
  change: () => Partial<ProductData>;
  field: keyof ProductData;
}

/** Scenario 1.3: the invalid edits named by the plan, one at a time. */
export const invalidEditRows: InvalidEditRow[] = [
  { title: 'a negative unit price', change: () => ({ unitPrice: -0.01 }), field: 'unitPrice' },
  { title: 'a unit price with 3 decimals', change: () => ({ unitPrice: 10.005 }), field: 'unitPrice' },
  { title: 'a tax rate of 100.01', change: () => ({ taxRate: 100.01 }), field: 'taxRate' },
  { title: 'a SKU of 2 characters', change: () => ({ sku: skuCharacters(2) }), field: 'sku' },
];
