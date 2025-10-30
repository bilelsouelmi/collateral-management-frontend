// src/app/core/services/user.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { 
  ProfileResponse, 
  ProfileUpdateRequest, 
  PasswordChangeRequest,
  UserPreferencesResponse,
  UserPreferencesRequest 
} from '../models/user';
import { ApiResponse } from '../models/api-response';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private readonly API_URL = `${environment.apiUrl}/users`;

  constructor(private http: HttpClient) {}

  // ==================== PROFILE METHODS ====================

  /**
   * Get current user profile
   * GET /api/users/profile
   */
  getProfile(): Observable<ApiResponse<ProfileResponse>> {
    return this.http.get<ApiResponse<ProfileResponse>>(`${this.API_URL}/profile`);
  }

  /**
   * Update user profile
   * PUT /api/users/profile
   */
  updateProfile(request: ProfileUpdateRequest): Observable<ApiResponse<ProfileResponse>> {
    return this.http.put<ApiResponse<ProfileResponse>>(`${this.API_URL}/profile`, request);
  }

  /**
   * Change user password
   * PUT /api/users/profile/password
   */
  changePassword(request: PasswordChangeRequest): Observable<ApiResponse<void>> {
    return this.http.put<ApiResponse<void>>(`${this.API_URL}/profile/password`, request);
  }

  // ==================== PREFERENCES/SETTINGS METHODS ====================

  /**
   * Get user preferences
   * GET /api/users/preferences
   */
  getPreferences(): Observable<ApiResponse<UserPreferencesResponse>> {
    return this.http.get<ApiResponse<UserPreferencesResponse>>(`${this.API_URL}/preferences`);
  }

  /**
   * Update user preferences
   * PUT /api/users/preferences
   */
  updatePreferences(request: UserPreferencesRequest): Observable<ApiResponse<UserPreferencesResponse>> {
    return this.http.put<ApiResponse<UserPreferencesResponse>>(`${this.API_URL}/preferences`, request);
  }
}