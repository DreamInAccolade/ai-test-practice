import { APIRequestContext, APIResponse, expect } from '@playwright/test';
import { PASSWORD, UserKey, users } from '../data/users';
import { CustomerData, InvoiceData, ProductData } from '../data/factories';

export interface Customer extends Required<Omit<CustomerData, 'phone' | 'city' | 'country' | 'vatNumber'>> {
  id: number;
  phone: string | null;
  city: string | null;
  country: string | null;
  vatNumber: string | null;
}

export interface Product {
  id: number;
  sku: string;
  name: string;
  unitPrice: number;
  taxRate: number;
  active: boolean;
}

export interface InvoiceLine {
  id: number;
  productId: number | null;
  description: string;
  quantity: number;
  unitPrice: number;
  taxRate: number;
  lineNet: number;
  lineTax: number;
}

export type InvoiceStatus = 'DRAFT' | 'SENT' | 'PAID' | 'CANCELLED';

export interface Invoice {
  id: number;
  number: string;
  customer: Customer;
  status: InvoiceStatus;
  overdue: boolean;
  issueDate: string;
  dueDate: string;
  paidDate: string | null;
  notes: string | null;
  lines: InvoiceLine[];
  subtotal: number;
  taxTotal: number;
  total: number;
}

export interface Page<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface Problem {
  status: number;
  title: string;
  detail: string;
  errors?: Record<string, string>;
}

/** Signs in through the API and returns the bearer token. */
export async function login(request: APIRequestContext, user: UserKey): Promise<string> {
  const response = await request.post('/api/auth/login', {
    data: { email: users[user].email, password: PASSWORD },
  });
  await expect(response, `login of ${user} should succeed`).toBeOK();
  return ((await response.json()) as { token: string }).token;
}

/**
 * A thin, typed client for one signed-in user.
 * get, post, put, patch and delete return the raw response, for tests that check status codes and errors.
 * The other methods expect success and return the parsed body, for arranging test data.
 */
export class ApiClient {
  constructor(
    private readonly request: APIRequestContext,
    private readonly token: string,
  ) {}

  private get headers(): Record<string, string> {
    return { Authorization: `Bearer ${this.token}` };
  }

  get(path: string, params?: Record<string, string | number>): Promise<APIResponse> {
    return this.request.get(path, { headers: this.headers, params });
  }
  post(path: string, data?: unknown): Promise<APIResponse> {
    return this.request.post(path, { headers: this.headers, data });
  }
  put(path: string, data?: unknown): Promise<APIResponse> {
    return this.request.put(path, { headers: this.headers, data });
  }
  patch(path: string, data?: unknown): Promise<APIResponse> {
    return this.request.patch(path, { headers: this.headers, data });
  }
  delete(path: string): Promise<APIResponse> {
    return this.request.delete(path, { headers: this.headers });
  }

  private async ok<T>(response: APIResponse, what: string): Promise<T> {
    await expect(response, `${what} should succeed`).toBeOK();
    return (await response.json()) as T;
  }

  async createCustomer(data: CustomerData): Promise<Customer> {
    return this.ok(await this.post('/api/customers', data), 'create customer');
  }
  async findCustomers(q: string, size = 100): Promise<Page<Customer>> {
    return this.ok(await this.get('/api/customers', { q, size }), 'search customers');
  }
  async createProduct(data: ProductData): Promise<Product> {
    return this.ok(await this.post('/api/products', data), 'create product');
  }
  async findProducts(q: string, size = 100): Promise<Page<Product>> {
    return this.ok(await this.get('/api/products', { q, size }), 'search products');
  }
  async createInvoice(data: InvoiceData): Promise<Invoice> {
    return this.ok(await this.post('/api/invoices', data), 'create invoice');
  }
  async getInvoice(id: number): Promise<Invoice> {
    return this.ok(await this.get(`/api/invoices/${id}`), 'get invoice');
  }
  async setInvoiceStatus(id: number, status: InvoiceStatus): Promise<Invoice> {
    return this.ok(await this.patch(`/api/invoices/${id}/status`, { status }), `move invoice to ${status}`);
  }
}

/** Asserts an RFC 9457 problem answer and returns it for more checks. */
export async function expectProblem(response: APIResponse, status: number): Promise<Problem> {
  expect(response.status(), `status of ${response.url()}`).toBe(status);
  expect(response.headers()['content-type']).toContain('application/problem+json');
  const problem = (await response.json()) as Problem;
  expect(problem.status).toBe(status);
  return problem;
}
