import { APIRequestContext, APIResponse, expect } from '@playwright/test';
import { CustomerData } from '../data/factories';
import { PASSWORD, UserKey, users } from '../data/users';

export interface Customer extends CustomerData {
  id: number;
}

export interface Page<T> {
  content: T[];
  totalElements: number;
}

/** Signs in through the API and returns the bearer token. */
export async function login(request: APIRequestContext, user: UserKey): Promise<string> {
  const response = await request.post('/api/auth/login', {
    data: { email: users[user].email, password: PASSWORD },
  });
  await expect(response, `login of ${user} should succeed`).toBeOK();
  return ((await response.json()) as { token: string }).token;
}

/** A small client for one signed-in user. Tests use it to arrange data fast, without the UI. */
export class ApiClient {
  constructor(
    private readonly request: APIRequestContext,
    private readonly token: string,
  ) {}

  private get headers(): Record<string, string> {
    return { Authorization: `Bearer ${this.token}` };
  }

  private async ok<T>(response: APIResponse, what: string): Promise<T> {
    await expect(response, `${what} should succeed`).toBeOK();
    return (await response.json()) as T;
  }

  async createCustomer(data: CustomerData): Promise<Customer> {
    const response = await this.request.post('/api/customers', { headers: this.headers, data });
    return this.ok(response, 'create customer');
  }

  async findCustomers(q: string): Promise<Page<Customer>> {
    const response = await this.request.get('/api/customers', { headers: this.headers, params: { q } });
    return this.ok(response, 'search customers');
  }
}
