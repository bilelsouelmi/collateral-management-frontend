// src/app/features/profile/profile.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDividerModule } from '@angular/material/divider';
import { UserService } from '../../core/services/user.service';
import { ProfileResponse, ProfileUpdateRequest, PasswordChangeRequest } from '../../core/models/user';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatFormFieldModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatDividerModule
  ],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css'
})
export class ProfileComponent implements OnInit {
  profile: ProfileResponse | null = null;
  profileForm!: FormGroup;
  passwordForm!: FormGroup;
  
  loading = false;
  editMode = false;
  changingPassword = false;
  
  hideCurrentPassword = true;
  hideNewPassword = true;
  hideConfirmPassword = true;

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private snackBar: MatSnackBar
  ) {
    this.initializeForms();
  }

  ngOnInit(): void {
    this.loadProfile();
  }

  /**
   * Initialize forms
   */
  private initializeForms(): void {
    // Profile form
    this.profileForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.maxLength(50)]],
      lastName: ['', [Validators.required, Validators.maxLength(50)]],
      email: ['', [Validators.required, Validators.email]],
      phoneNumber: ['', [Validators.pattern(/^[+]?[0-9]{10,15}$/)]]
    });

    // Password form
    this.passwordForm = this.fb.group({
      currentPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required]
    }, { validators: this.passwordMatchValidator });
  }

  /**
   * Custom validator to check if passwords match
   */
  private passwordMatchValidator(group: FormGroup): { [key: string]: boolean } | null {
    const newPassword = group.get('newPassword')?.value;
    const confirmPassword = group.get('confirmPassword')?.value;
    return newPassword === confirmPassword ? null : { passwordMismatch: true };
  }

  /**
   * Load user profile
   */
  loadProfile(): void {
    this.loading = true;
    this.userService.getProfile().subscribe({
      next: (response) => {
        this.profile = response.data!;
        this.populateForm();
        this.loading = false;
      },
      error: (error) => {
        console.error('Failed to load profile:', error);
        this.showMessage('Failed to load profile', true);
        this.loading = false;
      }
    });
  }

  /**
   * Populate form with profile data
   */
  private populateForm(): void {
    if (this.profile) {
      this.profileForm.patchValue({
        firstName: this.profile.firstName,
        lastName: this.profile.lastName,
        email: this.profile.email,
        phoneNumber: this.profile.phoneNumber || ''
      });
    }
  }

  /**
   * Toggle edit mode
   */
  toggleEditMode(): void {
    this.editMode = !this.editMode;
    if (!this.editMode) {
      this.populateForm(); // Reset form
    }
  }

  /**
   * Save profile changes
   */
  saveProfile(): void {
    if (this.profileForm.invalid) {
      this.showMessage('Please fix form errors', true);
      return;
    }

    this.loading = true;
    const request: ProfileUpdateRequest = this.profileForm.value;

    this.userService.updateProfile(request).subscribe({
      next: (response) => {
        this.profile = response.data!;
        this.editMode = false;
        this.loading = false;
        this.showMessage('Profile updated successfully');
      },
      error: (error) => {
        console.error('Failed to update profile:', error);
        const errorMsg = error.error?.message || 'Failed to update profile';
        this.showMessage(errorMsg, true);
        this.loading = false;
      }
    });
  }

  /**
   * Toggle password change mode
   */
  togglePasswordChange(): void {
    this.changingPassword = !this.changingPassword;
    if (!this.changingPassword) {
      this.passwordForm.reset();
    }
  }

  /**
   * Change password
   */
  changePassword(): void {
    if (this.passwordForm.invalid) {
      this.showMessage('Please fix form errors', true);
      return;
    }

    this.loading = true;
    const request: PasswordChangeRequest = this.passwordForm.value;

    this.userService.changePassword(request).subscribe({
      next: () => {
        this.passwordForm.reset();
        this.changingPassword = false;
        this.loading = false;
        this.showMessage('Password changed successfully');
      },
      error: (error) => {
        console.error('Failed to change password:', error);
        const errorMsg = error.error?.message || 'Failed to change password';
        this.showMessage(errorMsg, true);
        this.loading = false;
      }
    });
  }

  /**
   * Get user initials for avatar
   */
  getUserInitials(): string {
    if (!this.profile) return '??';
    const first = this.profile.firstName?.charAt(0) || '';
    const last = this.profile.lastName?.charAt(0) || '';
    return (first + last).toUpperCase();
  }

  /**
   * Format date
   */
  formatDate(date: string | Date | undefined): string {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString();
  }

  /**
   * Show snackbar message
   */
  private showMessage(message: string, isError = false): void {
    this.snackBar.open(message, 'Close', {
      duration: isError ? 5000 : 3000,
      horizontalPosition: 'end',
      verticalPosition: 'top',
      panelClass: isError ? ['error-snackbar'] : ['success-snackbar']
    });
  }
}