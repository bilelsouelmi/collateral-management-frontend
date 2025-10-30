// src/app/core/guards/auth.guard.ts
import { CanActivateFn, CanActivateChildFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { environment } from '../../../environments/environment';

export const authGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  
  // Check authentication directly from localStorage to avoid circular dependency
  const token = localStorage.getItem(environment.tokenKey);
  
  if (token && isTokenValid(token)) {
    return true;
  }

  // Clear invalid token
  if (token) {
    localStorage.removeItem(environment.tokenKey);
  }

  // Redirect to login with return URL
  router.navigate(['/auth/login'], {
    queryParams: { returnUrl: state.url }
  });
  return false;
};

export const authChildGuard: CanActivateChildFn = (childRoute, state) => {
  return authGuard(childRoute, state);
};

// Helper function to check if token is valid (not expired)
function isTokenValid(token: string): boolean {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.exp * 1000 > Date.now();
  } catch {
    return false;
  }
}

// Helper function to get user role from token
function getUserRole(token: string): string | null {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.authorities || null;
  } catch {
    return null;
  }
}

// Role-based guards
export const adminGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const token = localStorage.getItem(environment.tokenKey);

  if (!token || !isTokenValid(token)) {
    router.navigate(['/auth/login'], {
      queryParams: { returnUrl: state.url }
    });
    return false;
  }

  const role = getUserRole(token);
  if (role?.includes('ADMINISTRATOR')) {
    return true;
  }

  // User is logged in but not admin
  router.navigate(['/dashboard']);
  return false;
};

export const riskOfficerGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const token = localStorage.getItem(environment.tokenKey);

  if (!token || !isTokenValid(token)) {
    router.navigate(['/auth/login'], {
      queryParams: { returnUrl: state.url }
    });
    return false;
  }

  const role = getUserRole(token);
  if (role?.includes('ADMINISTRATOR') || role?.includes('RISK_OFFICER')) {
    return true;
  }

  // User is logged in but doesn't have required role
  router.navigate(['/dashboard']);
  return false;
};