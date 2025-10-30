// src/app/core/interceptors/auth.interceptor.ts
import { HttpInterceptorFn, HttpRequest, HttpHandlerFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { Router } from '@angular/router';
import { inject } from '@angular/core';

import { environment } from '../../../environments/environment';

export const authInterceptor: HttpInterceptorFn = (req: HttpRequest<unknown>, next: HttpHandlerFn) => {
  const router = inject(Router);
  
  // Only add token to requests going to our API
  if (!req.url.startsWith(environment.apiUrl)) {
    return next(req);
  }

  // Skip token for login and register requests
  const skipTokenUrls = [
    `${environment.apiUrl}/auth/login`,
    `${environment.apiUrl}/auth/register`,
    `${environment.apiUrl}/test/`
  ];

  const shouldSkipToken = skipTokenUrls.some(url => req.url.startsWith(url));
  
  if (shouldSkipToken) {
    return next(req);
  }

  // Get token directly from localStorage instead of AuthService
  const token = localStorage.getItem(environment.tokenKey);
  
  if (token) {
    // Clone request and add Authorization header
    const authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    return next(authReq).pipe(
      catchError(error => {
        // Handle 401 unauthorized - token might be expired
        if (error.status === 401) {
          // Clear token and redirect to login
          localStorage.removeItem(environment.tokenKey);
          router.navigate(['/auth/login']);
        }
        return throwError(() => error);
      })
    );
  }

  return next(req);
};