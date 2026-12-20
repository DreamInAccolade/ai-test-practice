import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import {
  Customer, Dashboard, DefectState, Invoice, InvoiceRequest, InvoiceStatus, InvoiceSummary, Page, Product, User,
} from './models';

type Query = Record<string, string | number | null | undefined>;

function params(query: Query): HttpParams {
  let p = new HttpParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== null && value !== undefined && value !== '') {
      p = p.set(key, value);
    }
  }
  return p;
}

@Injectable({ providedIn: 'root' })
export class Api {
  private readonly http = inject(HttpClient);

  login(email: string, password: string) {
    return this.http.post<{ token: string; user: User }>('/api/auth/login', { email, password });
  }
  me() {
    return this.http.get<User>('/api/auth/me');
  }
  dashboard() {
    return this.http.get<Dashboard>('/api/dashboard');
  }
  defects() {
    return this.http.get<DefectState[]>('/api/_lab/defects');
  }

  customers(query: Query) {
    return this.http.get<Page<Customer>>('/api/customers', { params: params(query) });
  }
  customer(id: number) {
    return this.http.get<Customer>(`/api/customers/${id}`);
  }
  saveCustomer(id: number | null, body: Partial<Customer>) {
    return id === null
      ? this.http.post<Customer>('/api/customers', body)
      : this.http.put<Customer>(`/api/customers/${id}`, body);
  }
  deleteCustomer(id: number) {
    return this.http.delete<void>(`/api/customers/${id}`);
  }

  products(query: Query) {
    return this.http.get<Page<Product>>('/api/products', { params: params(query) });
  }
  saveProduct(id: number | null, body: Partial<Product>) {
    return id === null
      ? this.http.post<Product>('/api/products', body)
      : this.http.put<Product>(`/api/products/${id}`, body);
  }
  deleteProduct(id: number) {
    return this.http.delete<void>(`/api/products/${id}`);
  }

  invoices(query: Query) {
    return this.http.get<Page<InvoiceSummary>>('/api/invoices', { params: params(query) });
  }
  invoice(id: number) {
    return this.http.get<Invoice>(`/api/invoices/${id}`);
  }
  saveInvoice(id: number | null, body: InvoiceRequest) {
    return id === null
      ? this.http.post<Invoice>('/api/invoices', body)
      : this.http.put<Invoice>(`/api/invoices/${id}`, body);
  }
  setInvoiceStatus(id: number, status: InvoiceStatus) {
    return this.http.patch<Invoice>(`/api/invoices/${id}/status`, { status });
  }
  deleteInvoice(id: number) {
    return this.http.delete<void>(`/api/invoices/${id}`);
  }
}
