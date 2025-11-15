import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { CanActivateFn } from '@angular/router';

export const AuthGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);

  // Controlla se l'utente è autenticato
  const isAuthenticated = !!localStorage.getItem('token');

  if (!isAuthenticated) {
    router.navigate(['/login']);
    return false;
  }

  // Controlla se la route richiede privilegi admin
  if (route.data['requiresAdmin']) {
    const isAdmin = localStorage.getItem('userRole') === 'admin';
    if (!isAdmin) {
      router.navigate(['/']);
      return false;
    }
  }

  return true;
};
