export type Role = 'ADMIN' | 'ACCOUNTANT';
export type InvoiceStatus = 'DRAFT' | 'SENT' | 'PAID' | 'CANCELLED';

export interface User {
  id: number;
  email: string;
  name: string;
  role: Role;
  tenantId: number;
  tenantName: string;
}

export interface Page<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface Customer {
  id: number;
  name: string;
  email: string;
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

export interface InvoiceSummary {
  id: number;
  number: string;
  customerId: number;
  customerName: string;
  status: InvoiceStatus;
  overdue: boolean;
  issueDate: string;
  dueDate: string;
  total: number;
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

export interface InvoiceRequest {
  customerId: number | null;
  issueDate: string;
  dueDate: string;
  notes: string;
  lines: { productId: number | null; quantity: number }[];
}

export interface Dashboard {
  customers: number;
  products: number;
  invoices: number;
  draft: number;
  sent: number;
  paid: number;
  cancelled: number;
  overdue: number;
  paidRevenue: number;
  outstanding: number;
  recentInvoices: InvoiceSummary[];
}

export interface DefectState {
  id: string;
  layer: string;
  description: string;
  active: boolean;
}

/** Shape of an error answer from the API (RFC 9457 problem document). */
export interface Problem {
  status: number;
  title: string;
  detail: string;
  errors?: Record<string, string>;
}
