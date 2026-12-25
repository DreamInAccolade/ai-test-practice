import { ApiClient, Invoice, Page, Product, expectProblem } from '../../src/api/api-client';
import { Contract } from '../../src/api/contract';
import { ProductData, buildCustomer, buildInvoice, buildProduct } from '../../src/data/factories';
import { invalidEditRows, invalidProductRows, validProductRows } from '../../src/data/products.data';
import { stableCompany } from '../../src/data/users';
import { expect, test } from '../../src/fixtures/test';

// API scenarios of the approved plan specs/product-management.md (sections 1, 3, 4, 6, 7 and 8.2).
// Expected results come from docs/requirements.md. Error wording is not asserted (open question 5 of the plan).

let contract: Contract;

test.beforeAll(async ({ request }) => {
  contract = await Contract.load(request);
});

async function getProduct(api: ApiClient, id: number): Promise<Product> {
  const response = await api.get(`/api/products/${id}`);
  expect(response.status(), `GET product ${id}`).toBe(200);
  return (await response.json()) as Product;
}

/**
 * Proves that no product with this exact SKU exists in the company. The search may match parts of SKUs and names,
 * so every page of hits is read and filtered on the SKU itself. Case is ignored, so a refused SKU that the API
 * stored in capitals is caught too.
 */
async function expectNoProductWithSku(api: ApiClient, sku: unknown): Promise<void> {
  // An empty or missing SKU has nothing to search for; expectNotSaved covers those rows by name.
  if (typeof sku !== 'string' || sku === '') return;
  const matches: Product[] = [];
  for (let page = 0, totalPages = 1; page < totalPages; page++) {
    const response = await api.get('/api/products', { q: sku, size: 100, page });
    expect(response.status(), `search products for SKU "${sku}", page ${page}`).toBe(200);
    const found = (await response.json()) as Page<Product>;
    totalPages = found.totalPages;
    matches.push(...found.content.filter((p) => p.sku.toUpperCase() === sku.toUpperCase()));
  }
  expect(matches, `no product may exist with SKU "${sku}"`).toEqual([]);
}

/** Proves that no product with this SKU or this name was saved, whatever the search matching rules are. */
async function expectNotSaved(api: ApiClient, body: Record<string, unknown>): Promise<void> {
  for (const term of [body.sku, body.name]) {
    if (typeof term !== 'string' || term === '') continue;
    const found = await api.findProducts(term);
    const saved = found.content.filter((p) => p.sku === body.sku || p.name === body.name);
    expect(saved, `no product may be saved for search "${term}"`).toEqual([]);
  }
}

test.describe('1.1 a product at each valid limit is saved as sent (PROD-1)', () => {
  for (const { title, build } of validProductRows) {
    test(`an admin creates a product with ${title}`, async ({ api }) => {
      test.info().annotations.push({ type: 'requirement', description: 'PROD-1' });
      const data = build();

      const response = await api.post('/api/products', data);

      expect(response.status()).toBe(201);
      const created = (await response.json()) as Product;
      expect(created).toEqual({ id: expect.any(Number), ...data });
      contract.expectMatches('ProductResponse', created);
      expect(await getProduct(api, created.id)).toEqual(created);
    });
  }
});

test.describe('1.2 a product with an invalid field is refused and nothing is saved (PROD-1)', () => {
  for (const { title, build, field } of invalidProductRows) {
    test(`a product with ${title} is refused with an error on ${field}`, async ({ api }) => {
      test.info().annotations.push({ type: 'requirement', description: 'PROD-1' });
      const body = build();

      const problem = await expectProblem(await api.post('/api/products', body), 400);

      // Checked first, so a failing field check below cannot hide a saved product.
      await expectNoProductWithSku(api, body.sku);
      await expectNotSaved(api, body);
      expect(Object.keys(problem.errors ?? {}), 'the field in error').toEqual([field]);
    });
  }
});

test.describe('1.3 an invalid edit is refused and the product is unchanged (PROD-1)', () => {
  for (const { title, change, field } of invalidEditRows) {
    test(`an edit with ${title} is refused and the product keeps its values`, async ({ api }) => {
      test.info().annotations.push({ type: 'requirement', description: 'PROD-1' });
      const product = await api.createProduct(buildProduct());

      const response = await api.put(`/api/products/${product.id}`, { ...product, ...change() });

      const problem = await expectProblem(response, 400);
      expect(Object.keys(problem.errors ?? {}), 'the field in error').toEqual([field]);
      expect(await getProduct(api, product.id)).toEqual(product);
    });
  }
});

test.describe('1.4 a new product is active unless it says otherwise (PROD-1)', () => {
  test('a product created without "active" is active', async ({ api }) => {
    test.info().annotations.push({ type: 'requirement', description: 'PROD-1' });
    const data: Partial<ProductData> = buildProduct();
    delete data.active;

    const response = await api.post('/api/products', data);

    expect(response.status()).toBe(201);
    const created = (await response.json()) as Product;
    expect(created.active).toBe(true);
    expect((await getProduct(api, created.id)).active).toBe(true);
  });

  test('a product created with "active: false" is inactive', async ({ api }) => {
    test.info().annotations.push({ type: 'requirement', description: 'PROD-1' });
    const data = buildProduct({ active: false });

    const response = await api.post('/api/products', data);

    expect(response.status()).toBe(201);
    const created = (await response.json()) as Product;
    expect(created.active).toBe(false);
    expect((await getProduct(api, created.id)).active).toBe(false);
  });
});

test.describe('3. a SKU is used only once per company (PROD-2)', () => {
  test('3.1 a new product with a SKU already used in the company is refused', async ({ api }) => {
    test.info().annotations.push({ type: 'requirement', description: 'PROD-2' });
    const first = await api.createProduct(buildProduct());
    const duplicate = buildProduct({ sku: first.sku });

    const problem = await expectProblem(await api.post('/api/products', duplicate), 400);

    // The SKU exists by design here: the first product must be the only one that has it.
    const found = await api.findProducts(first.sku);
    expect(found.content).toEqual([first]);
    expect((await api.findProducts(duplicate.name)).totalElements, 'the duplicate was not saved').toBe(0);
    expect(Object.keys(problem.errors ?? {}), 'the field in error').toEqual(['sku']);
  });

  test('3.1 an edit that takes a SKU already used in the company is refused', async ({ api }) => {
    test.info().annotations.push({ type: 'requirement', description: 'PROD-2' });
    const first = await api.createProduct(buildProduct());
    const second = await api.createProduct(buildProduct());

    const response = await api.put(`/api/products/${second.id}`, { ...second, sku: first.sku });

    const problem = await expectProblem(response, 400);
    expect(Object.keys(problem.errors ?? {}), 'the field in error').toEqual(['sku']);
    expect((await api.findProducts(first.sku)).content).toEqual([first]);
    expect(await getProduct(api, second.id), 'the second product keeps its own SKU').toEqual(second);
  });

  test('3.2 another company may use the same SKU', async ({ api, apiAs }) => {
    test.info().annotations.push({ type: 'requirement', description: 'PROD-2' });
    const other = await apiAs('otherTenant');
    // Read only: a SKU present in both seeds, found at run time (no write to Globex, plan question 17).
    const ownSkus = new Set((await api.findProducts('')).content.map((p) => p.sku));
    const shared = (await other.findProducts('')).content.find((p) => ownSkus.has(p.sku));
    expect(shared, 'a SKU must exist in the seed of both companies').toBeDefined();
    const sku = shared!.sku;

    const ownMatches = (await api.findProducts(sku)).content.filter((p) => p.sku === sku);
    const otherMatches = (await other.findProducts(sku)).content.filter((p) => p.sku === sku);

    expect(ownMatches).toHaveLength(1);
    expect(otherMatches).toHaveLength(1);
    expect(ownMatches[0]!.id, 'each company has its own product').not.toBe(otherMatches[0]!.id);
  });
});

test.describe('4.1 an admin manages products (PROD-3, AUTH-3)', () => {
  test('an admin can create, edit and delete a product', async ({ api }) => {
    test.info().annotations.push({ type: 'requirement', description: 'PROD-3, AUTH-3' });
    const data = buildProduct();

    const created = await api.post('/api/products', data);
    expect(created.status()).toBe(201);
    const product = (await created.json()) as Product;
    expect(product).toEqual({ id: expect.any(Number), ...data });
    contract.expectMatches('ProductResponse', product);

    const changes = { name: `${data.name} edited`, unitPrice: 42.42, taxRate: 10, active: false };
    const updated = await api.put(`/api/products/${product.id}`, { ...product, ...changes });
    expect(updated.status()).toBe(200);
    const updatedBody = (await updated.json()) as Product;
    expect(updatedBody).toEqual({ ...product, ...changes });
    contract.expectMatches('ProductResponse', updatedBody);
    expect(await getProduct(api, product.id)).toEqual({ ...product, ...changes });

    const deleted = await api.delete(`/api/products/${product.id}`);
    expect(deleted.status()).toBe(204);
    await expectProblem(await api.get(`/api/products/${product.id}`), 404);
  });
});

test.describe('4.2 an accountant cannot change products, and nothing changes (PROD-3, AUTH-3)', () => {
  test('an accountant can read the product list', async ({ api, apiAs }) => {
    test.info().annotations.push({ type: 'requirement', description: 'PROD-3' });
    const accountant = await apiAs('accountant');
    const product = await api.createProduct(buildProduct());

    const response = await accountant.get('/api/products');

    expect(response.status()).toBe(200);
    contract.expectMatches('PageResponseProductResponse', await response.json());
    expect((await accountant.findProducts(product.sku)).content).toEqual([product]);
  });

  test('an accountant cannot create a product, and nothing is saved', async ({ api, apiAs }) => {
    test.info().annotations.push({ type: 'requirement', description: 'AUTH-3, PROD-3' });
    const accountant = await apiAs('accountant');
    const data = buildProduct();

    await expectProblem(await accountant.post('/api/products', data), 403);

    await expectNoProductWithSku(api, data.sku);
  });

  test('an accountant cannot edit a product, and it keeps its values', async ({ api, apiAs }) => {
    test.info().annotations.push({ type: 'requirement', description: 'AUTH-3, PROD-3' });
    const accountant = await apiAs('accountant');
    const product = await api.createProduct(buildProduct());

    const response = await accountant.put(`/api/products/${product.id}`, { ...product, unitPrice: 1 });

    await expectProblem(response, 403);
    expect(await getProduct(api, product.id)).toEqual(product);
  });

  test('an accountant cannot deactivate a product, and it stays active', async ({ api, apiAs }) => {
    test.info().annotations.push({ type: 'requirement', description: 'AUTH-3, PROD-3' });
    const accountant = await apiAs('accountant');
    const product = await api.createProduct(buildProduct());

    const response = await accountant.put(`/api/products/${product.id}`, { ...product, active: false });

    await expectProblem(response, 403);
    expect(await getProduct(api, product.id)).toEqual(product);
  });

  test('an accountant cannot delete a product, and it still exists', async ({ api, apiAs }) => {
    test.info().annotations.push({ type: 'requirement', description: 'AUTH-3, PROD-3' });
    const accountant = await apiAs('accountant');
    const product = await api.createProduct(buildProduct());

    await expectProblem(await accountant.delete(`/api/products/${product.id}`), 403);

    expect(await getProduct(api, product.id)).toEqual(product);
  });
});

// A product of another company answers 404, not 403, so its ids stay secret (AUTH-4).
test.describe('6. tenant isolation (AUTH-4)', () => {
  test('6.1 another company cannot read, edit or delete an Acme product', async ({ api, apiAs }) => {
    test.info().annotations.push({ type: 'requirement', description: 'AUTH-4' });
    const other = await apiAs('otherTenant');
    const product = await api.createProduct(buildProduct());
    const path = `/api/products/${product.id}`;

    await expectProblem(await other.get(path), 404);
    await expectProblem(await other.put(path, { ...product, unitPrice: 1 }), 404);
    await expectProblem(await other.delete(path), 404);

    expect(await getProduct(api, product.id)).toEqual(product);
  });

  test('6.2 lists and search only return the products of the own company', async ({ api, apiAs }) => {
    test.info().annotations.push({ type: 'requirement', description: 'AUTH-4' });
    const other = await apiAs('otherTenant');
    const product = await api.createProduct(buildProduct());

    expect((await other.findProducts(product.sku)).totalElements).toBe(0);
    expect((await other.findProducts(product.name)).totalElements).toBe(0);
    expect((await api.findProducts(product.sku)).totalElements).toBe(1);
    expect((await api.findProducts(product.name)).totalElements).toBe(1);
  });

  test('6.3 an invoice cannot use a product of another company', async ({ api, apiAs }) => {
    test.info().annotations.push({ type: 'requirement', description: 'AUTH-4' });
    const other = await apiAs('otherTenant');
    const [foreignProduct] = (await other.findProducts('')).content;
    expect(foreignProduct, 'Globex must have a seed product').toBeDefined();
    const customer = await api.createCustomer(buildCustomer());

    const response = await api.post(
      '/api/invoices',
      buildInvoice(customer.id, [{ productId: foreignProduct!.id, quantity: 1 }]),
    );

    const problem = await expectProblem(response, 400);
    expect(Object.keys(problem.errors ?? {})).toEqual(['lines[0].productId']);
    expect(problem.errors!['lines[0].productId']).toMatch(/not found/i);
    const invoices = (await (
      await api.get('/api/invoices', { customerId: customer.id })
    ).json()) as Page<Invoice>;
    expect(invoices.totalElements, 'no invoice was created').toBe(0);
  });
});

test.describe('7. list, sort and search (PROD-4)', () => {
  test('7.1 the list gives ten products per page, sorted by name', async ({ apiAs }) => {
    test.info().annotations.push({ type: 'requirement', description: 'PROD-4' });
    const stable = await apiAs('stable');

    const first = (await (await stable.get('/api/products', { page: 0 })).json()) as Page<Product>;
    const second = (await (await stable.get('/api/products', { page: 1 })).json()) as Page<Product>;

    expect(first.content).toHaveLength(10);
    expect(second.content).toHaveLength(stableCompany.products - 10);
    expect(first.totalPages).toBe(2);
    expect(first.totalElements).toBe(stableCompany.products);
    const ids = [...first.content, ...second.content].map((p) => p.id);
    expect(new Set(ids).size, 'no product on both pages').toBe(stableCompany.products);
    // The Umbrella seed names are plain ASCII starting with a capital, so the collation (question 11) does not matter.
    const names = [...first.content, ...second.content].map((p) => p.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
  });

  test('7.2 search finds a product by its full name', async ({ api }) => {
    test.info().annotations.push({ type: 'requirement', description: 'PROD-4' });
    const product = await api.createProduct(buildProduct());

    expect((await api.findProducts(product.name)).content).toEqual([product]);
  });

  test('7.2 search finds a product by its full SKU', async ({ api }) => {
    test.info().annotations.push({ type: 'requirement', description: 'PROD-4' });
    const product = await api.createProduct(buildProduct());

    expect((await api.findProducts(product.sku)).content).toEqual([product]);
  });

  test('7.2 a search term that matches no name or SKU returns nothing', async ({ api }) => {
    test.info().annotations.push({ type: 'requirement', description: 'PROD-4' });
    await api.createProduct(buildProduct());

    expect((await api.findProducts(`nomatch-${buildProduct().sku}`)).totalElements).toBe(0);
  });
});

test.describe('8.2 inactive products stay on existing invoices (PROD-5)', () => {
  test('a product made inactive stays on the invoices that already use it', async ({ api }) => {
    test.info().annotations.push({ type: 'requirement', description: 'PROD-5, INV-3, INV-4' });
    const customer = await api.createCustomer(buildCustomer());
    const product = await api.createProduct(buildProduct({ unitPrice: 100, taxRate: 20 }));
    const line = [{ productId: product.id, quantity: 1 }];
    const draft = await api.createInvoice(buildInvoice(customer.id, line));
    const sentInvoice = await api.createInvoice(buildInvoice(customer.id, line));
    const sent = await api.setInvoiceStatus(sentInvoice.id, 'SENT');

    const deactivated = await api.put(`/api/products/${product.id}`, { ...product, active: false });
    expect(deactivated.status()).toBe(200);

    // Do not save the draft again (plan question 14).
    for (const before of [draft, sent]) {
      const after = await api.getInvoice(before.id);
      expect(after.lines).toEqual(before.lines);
      expect(after.lines).toEqual([
        expect.objectContaining({
          productId: product.id,
          unitPrice: 100,
          taxRate: 20,
          lineNet: 100,
          lineTax: 20,
        }),
      ]);
      expect(after).toMatchObject({ subtotal: 100, taxTotal: 20, total: 120, status: before.status });
    }
  });
});
