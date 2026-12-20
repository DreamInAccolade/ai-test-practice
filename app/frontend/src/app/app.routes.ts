import { Routes } from '@angular/router';
import { signedIn, signedOut } from './core/auth';
import { CustomerForm } from './pages/customer-form';
import { Customers } from './pages/customers';
import { DashboardPage } from './pages/dashboard';
import { InvoiceDetail } from './pages/invoice-detail';
import { InvoiceForm } from './pages/invoice-form';
import { Invoices } from './pages/invoices';
import { Login } from './pages/login';
import { Products } from './pages/products';
import { Shell } from './pages/shell';

export const routes: Routes = [
  { path: 'login', component: Login, canActivate: [signedOut], title: 'Sign in · InvoiceLab' },
  {
    path: '',
    component: Shell,
    canActivate: [signedIn],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', component: DashboardPage, title: 'Dashboard · InvoiceLab' },
      { path: 'customers', component: Customers, title: 'Customers · InvoiceLab' },
      { path: 'customers/new', component: CustomerForm, title: 'New customer · InvoiceLab' },
      { path: 'customers/:id/edit', component: CustomerForm, title: 'Edit customer · InvoiceLab' },
      { path: 'products', component: Products, title: 'Products · InvoiceLab' },
      { path: 'invoices', component: Invoices, title: 'Invoices · InvoiceLab' },
      { path: 'invoices/new', component: InvoiceForm, title: 'New invoice · InvoiceLab' },
      { path: 'invoices/:id/edit', component: InvoiceForm, title: 'Edit invoice · InvoiceLab' },
      { path: 'invoices/:id', component: InvoiceDetail, title: 'Invoice · InvoiceLab' },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
