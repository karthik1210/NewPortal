import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    loadComponent: () => import('./components/patient-login/patient-login.component').then(m => m.PatientLoginComponent)
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./components/dashboard/dashboard.component').then(m => m.DashboardComponent)
  },
  {
    path: 'cashless',
    loadComponent: () => import('./components/cashless/cashless.component').then(m => m.CashlessComponent)
  },
  {
    path: 'reimbursement',
    loadComponent: () => import('./components/reimbursement/reimbursement.component').then(m => m.ReimbursementComponent)
  },
  {
    path: '**',
    redirectTo: '/login'
  }
];
