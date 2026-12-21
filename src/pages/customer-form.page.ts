import { Locator, Page } from '@playwright/test';
import { CustomerData } from '../data/factories';

export class CustomerFormPage {
  readonly name: Locator;
  readonly email: Locator;
  readonly phone: Locator;
  readonly city: Locator;
  readonly country: Locator;
  readonly vatNumber: Locator;
  readonly save: Locator;
  readonly cancel: Locator;
  readonly error: Locator;

  constructor(private readonly page: Page) {
    this.name = page.getByLabel('Name');
    this.email = page.getByLabel('Email');
    this.phone = page.getByLabel('Phone');
    this.city = page.getByLabel('City');
    this.country = page.getByLabel('Country');
    this.vatNumber = page.getByLabel('VAT number');
    this.save = page.getByRole('button', { name: 'Save customer' });
    this.cancel = page.getByRole('link', { name: 'Cancel' });
    this.error = page.getByRole('alert');
  }

  async gotoNew(): Promise<void> {
    await this.page.goto('/customers/new');
  }

  async fill(data: Partial<CustomerData>): Promise<void> {
    if (data.name !== undefined) await this.name.fill(data.name);
    if (data.email !== undefined) await this.email.fill(data.email);
    if (data.phone !== undefined) await this.phone.fill(data.phone);
    if (data.city !== undefined) await this.city.fill(data.city);
    if (data.country !== undefined) await this.country.fill(data.country);
    if (data.vatNumber !== undefined) await this.vatNumber.fill(data.vatNumber);
  }

  /** The validation message shown under a field. */
  fieldError(field: 'name' | 'email' | 'vat'): Locator {
    return this.page.getByTestId(`${field}-error`);
  }
}
