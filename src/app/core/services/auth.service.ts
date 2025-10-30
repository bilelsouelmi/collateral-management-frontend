// src/app/core/services/auth.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { map, catchError, tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { LoginRequest, LoginResponse, RegisterRequest, AuthState, TokenPayload } from '../models/auth';
import { ApiResponse } from '../models/api-response';
import { User } from '../models/user';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly API_URL = environment.apiUrl;
  private readonly TOKEN_KEY = environment.tokenKey;

  private authState = new BehaviorSubject<AuthState>({
    isAuthenticated: false,
    user: null,
    token: null,
    loading: false,
    error: null
  });

  public authState$ = this.authState.asObservable();

  constructor(private http: HttpClient) {
    this.initializeAuth();
  }

  /**
   * Initialize authentication state from stored token
   */
  private initializeAuth(): void {
    console.log('=== AUTH INITIALIZATION START ===');
    const token = this.getStoredToken();
    console.log('Token exists:', !!token);
    
    if (token && this.isTokenValid(token)) {
      console.log('Token is valid, setting authenticated state');
      this.updateAuthState({ 
        isAuthenticated: true, 
        token, 
        loading: false,
        error: null 
      });
      
      console.log('About to load current user');
      this.loadCurrentUser().subscribe({
        next: (user) => {
          console.log('User loaded successfully:', user);
        },
        error: (error) => {
          console.log('Failed to load user:', error);
        }
      });
    } else {
      console.log('No valid token found');
      this.updateAuthState({
        isAuthenticated: false,
        user: null,
        token: null,
        loading: false,
        error: null
      });
    }
    console.log('=== AUTH INITIALIZATION END ===');
  }

  /**
   * Login user - calls your /api/auth/login endpoint
   */
  login(credentials: LoginRequest): Observable<LoginResponse> {
    console.log('API_URL:', this.API_URL);
    console.log('Full login URL:', `${this.API_URL}/auth/login`);
    console.log('Credentials being sent:', credentials);
    
    this.updateAuthState({ loading: true, error: null });

    return this.http.post<LoginResponse>(`${this.API_URL}/auth/login`, credentials)
      .pipe(
        tap(response => {
          console.log('Login response received:', response);
          this.storeToken(response.token);
          this.updateAuthState({
            isAuthenticated: true,
            token: response.token,
            loading: false,
            error: null
          });
        }),
        catchError(error => {
          console.error('Login error:', error);
          console.error('Error URL:', error.url);
          console.error('Error status:', error.status);
          console.error('Error message:', error.message);
          
          this.updateAuthState({ 
            loading: false, 
            error: this.extractErrorMessage(error) 
          });
          return throwError(() => error);
        })
      );
  }

  /**
   * Register user - calls your /api/auth/register endpoint
   */
  register(userData: RegisterRequest): Observable<ApiResponse<string>> {
    return this.http.post<ApiResponse<string>>(`${this.API_URL}/auth/register`, userData)
      .pipe(
        catchError(error => {
          return throwError(() => error);
        })
      );
  }

  /**
   * Load current user - calls your /api/users/me endpoint
   */
  loadCurrentUser(): Observable<User> {
    return this.http.get<User>(`${this.API_URL}/users/me`)
      .pipe(
        tap(user => {
          this.updateAuthState({ user });
        }),
        catchError(error => {
          this.logout();
          return throwError(() => error);
        })
      );
  }

  /**
   * Logout user - calls your /api/auth/logout endpoint
   */
  logout(): Observable<any> {
    return this.http.post(`${this.API_URL}/auth/logout`, {})
      .pipe(
        tap(() => {
          this.clearAuthData();
        }),
        catchError(() => {
          // Even if logout fails on backend, clear local data
          this.clearAuthData();
          return throwError(() => new Error('Logout failed'));
        })
      );
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    const token = this.getStoredToken();
    return !!(token && this.isTokenValid(token));
  }

  /**
   * Get current user
   */
  getCurrentUser(): User | null {
    return this.authState.value.user;
  }

  /**
   * Get current token
   */
  getToken(): string | null {
    return this.getStoredToken();
  }

  /**
   * Check if user has specific role
   * ✅ MÉTHODE CORRIGÉE
   */
  hasRole(role: string): boolean {
    // First try to get from current user
    const user = this.getCurrentUser();
    if (user) {
      return user?.role?.name === role || user?.role?.type === role;
    }
    
    // If user not loaded yet, check directly from token
    const token = this.getStoredToken();
    if (!token) {
      return false;
    }

    try {
      const payload = this.decodeToken(token);
      const authorities = payload.authorities || '';
      
      console.log('Checking role:', role);
      console.log('Token authorities:', authorities);
      
      // Check if role exists in authorities
      // Backend sends: "ROLE_ADMINISTRATOR", "ROLE_RISK_OFFICER", etc.
      const hasRole = authorities.includes('ROLE_' + role) || 
                      authorities.includes(role) ||
                      authorities === role;
      
      console.log('Has role result:', hasRole);
      return hasRole;
    } catch (error) {
      console.error('Error checking role:', error);
      return false;
    }
  }

  /**
   * Check if user has any of the specified roles
   */
  hasAnyRole(roles: string[]): boolean {
    return roles.some(role => this.hasRole(role));
  }

  /**
   * Check if user is admin
   */
  isAdmin(): boolean {
    return this.hasRole('ADMINISTRATOR');
  }

  /**
   * Check if user is risk officer
   */
  isRiskOfficer(): boolean {
    return this.hasRole('RISK_OFFICER');
  }

  /**
   * Store token in localStorage
   */
  private storeToken(token: string): void {
    localStorage.setItem(this.TOKEN_KEY, token);
  }

  /**
   * Get stored token from localStorage
   */
  private getStoredToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  /**
   * Clear authentication data
   */
  private clearAuthData(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    this.updateAuthState({
      isAuthenticated: false,
      user: null,
      token: null,
      loading: false,
      error: null
    });
  }

  /**
   * Update authentication state
   */
  private updateAuthState(updates: Partial<AuthState>): void {
    this.authState.next({
      ...this.authState.value,
      ...updates
    });
  }

  /**
   * Check if token is valid (not expired)
   */
  private isTokenValid(token: string): boolean {
    try {
      const payload = this.decodeToken(token);
      return payload.exp * 1000 > Date.now();
    } catch {
      return false;
    }
  }

  /**
   * Decode JWT token
   */
  private decodeToken(token: string): TokenPayload {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  }

  /**
   * Extract error message from HTTP error
   */
  private extractErrorMessage(error: HttpErrorResponse): string {
    if (error.error?.message) {
      return error.error.message;
    }
    if (error.error?.error) {
      return error.error.error;
    }
    if (error.message) {
      return error.message;
    }
    return 'An unexpected error occurred';
  }
}
