// src/app/core/models/user.ts
export interface User {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  isActive: boolean;
  role: Role;
  createdAt: Date;
  lastModifiedAt?: Date;
  lastLogin?: Date;
}

export interface Role {
  id: number;
  name: string;
  description: string;
  type: RoleType;
  isActive: boolean;
}

export enum RoleType {
  ADMINISTRATOR = 'ADMINISTRATOR',
  RISK_OFFICER = 'RISK_OFFICER',
  MANAGER = 'MANAGER'
}

// ==================== NEW: Profile & Settings DTOs ====================

/**
 * Profile Response from backend GET /api/users/profile
 */
export interface ProfileResponse {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  phoneNumber?: string;
  role: string;
  isActive: boolean;
  createdAt: string | Date;
  lastLogin?: string | Date;
  lastModifiedAt?: string | Date;
}

/**
 * Profile Update Request for PUT /api/users/profile
 */
export interface ProfileUpdateRequest {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
}

/**
 * Password Change Request for PUT /api/users/profile/password
 */
export interface PasswordChangeRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

/**
 * User Preferences Response from GET /api/users/preferences
 */
export interface UserPreferencesResponse {
  id: number;
  userId: number;
  
  // Notification Preferences
  emailNotifications: boolean;
  alertNotifications: boolean;
  marginCallNotifications: boolean;
  reportNotifications: boolean;
  
  // Display Preferences
  theme: string;
  language: string;
  dateFormat: string;
  currency: string;
  
  // Dashboard Preferences
  defaultView: string;
  showWelcomeMessage: boolean;
  
  // Alert Thresholds
  riskAlertThreshold: number;
  marginCallThreshold: number;
  
  createdAt: string | Date;
  lastModifiedAt?: string | Date;
}

/**
 * User Preferences Update Request for PUT /api/users/preferences
 */
export interface UserPreferencesRequest {
  // Notification Preferences
  emailNotifications?: boolean;
  alertNotifications?: boolean;
  marginCallNotifications?: boolean;
  reportNotifications?: boolean;
  
  // Display Preferences
  theme?: string;
  language?: string;
  dateFormat?: string;
  currency?: string;
  
  // Dashboard Preferences
  defaultView?: string;
  showWelcomeMessage?: boolean;
  
  // Alert Thresholds
  riskAlertThreshold?: number;
  marginCallThreshold?: number;
}

// ==================== LEGACY (keep for backward compatibility) ====================

export interface UserProfile {
  user: User;
  fullName: string;
  permissions: string[];
  preferences?: UserPreferences;
}

export interface UserPreferences {
  currency: string;
  timezone: string;
  dateFormat: string;
  enableRealTimeUpdates: boolean;
  enableEmailNotifications: boolean;
  enableDesktopNotifications: boolean;
  dashboardLayout: string;
}