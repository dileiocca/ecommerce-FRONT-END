import { Routes } from '@angular/router';
import { AuthGuard } from './guards/auth-guard';
import {adminGuard} from './guards/admin-guard';

export const routes: Routes = [
  // Homepage
  {
    path: '',
    loadComponent: () => import('./components/homepage/homepage').then(m => m.HomepageComponent)
  },

  // Autenticazione
  {
    path: 'login',
    loadComponent: () => import('./components/login/login').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./components/register/register').then(m => m.RegisterComponent)
  },

  // Catalogo e prodotti
  {
    path: 'catalogo',
    loadComponent: () => import('./components/catalogo/catalogo').then(m => m.CatalogoComponent)
  },
  {
    path: 'prodotto/:id',
    loadComponent: () => import('./components/product-detail/product-detail').then(m => m.ProductDetailComponent)
  },

  // Carrello e checkout - protetti da AuthGuard
  {
    path: 'carrello',
    loadComponent: () => import('./components/cart/cart').then(m => m.Cart),
    canActivate: [AuthGuard]
  },
  {
    path: 'checkout',
    loadComponent: () => import('./components/checkout/checkout').then(m => m.Checkout),
    canActivate: [AuthGuard]
  },

  // Profilo utente
  {
    path: 'profilo',
    loadComponent: () => import('./components/profilo/profilo').then(m => m.Profilo),
    canActivate: [AuthGuard]
  },

  // Ordini
  {
    path: 'ordini/:id',
    loadComponent: () => import('./components/profilo/ordini/ordini').then(m => m.Ordini),
    canActivate: [AuthGuard]
  },
  {
    path: 'profilo/ordini',
    loadComponent: () => import('./components/profilo/ordini/ordini').then(m => m.Ordini),
    canActivate: [AuthGuard]
  },

  // Area admin
  {
    path: 'admin',
    loadComponent: () => import('./components/admin/admin').then(m => m.AdminComponent),
    canActivate: [adminGuard],
    data: { requiresAdmin: true }


  },

  // Fallback per rotte non trovate
  {
    path: '**',
    redirectTo: ''
  }
];
