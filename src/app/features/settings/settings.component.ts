// src/app/features/settings/settings.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSelectModule } from '@angular/material/select';
import { MatSliderModule } from '@angular/material/slider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { UserService } from '../../core/services/user.service';
import { UserPreferencesResponse, UserPreferencesRequest } from '../../core/models/user';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatSlideToggleModule,
    MatSelectModule,
    MatSliderModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatDividerModule,
    MatFormFieldModule,
    MatInputModule,
    MatDialogModule
  ],
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.css'
})
export class SettingsComponent implements OnInit {
  preferences: UserPreferencesResponse | null = null;
  settingsForm!: FormGroup;
  
  loading = false;
  hasChanges = false;

  // Dropdown options
  themeOptions = [
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' },
    { value: 'auto', label: 'Auto (System)' }
  ];

  languageOptions = [
    { value: 'en', label: 'English' },
    { value: 'fr', label: 'Français' },
    { value: 'es', label: 'Español' },
    { value: 'de', label: 'Deutsch' }
  ];

  dateFormatOptions = [
    { value: 'DD/MM/YYYY', label: 'DD/MM/YYYY (31/12/2024)' },
    { value: 'MM/DD/YYYY', label: 'MM/DD/YYYY (12/31/2024)' },
    { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD (2024-12-31)' }
  ];

  currencyOptions = [
    { value: 'USD', label: 'USD ($)' },
    { value: 'EUR', label: 'EUR (€)' },
    { value: 'GBP', label: 'GBP (£)' },
    { value: 'JPY', label: 'JPY (¥)' }
  ];

  defaultViewOptions = [
    { value: 'dashboard', label: 'Dashboard' },
    { value: 'portfolios', label: 'Portfolios' },
    { value: 'assets', label: 'Assets' },
    { value: 'risk', label: 'Risk Overview' }
  ];

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {
    this.initializeForm();
  }

  ngOnInit(): void {
    this.loadPreferences();
  }

  /**
   * Initialize settings form
   */
  private initializeForm(): void {
    this.settingsForm = this.fb.group({
      // Notification Preferences
      emailNotifications: [true],
      alertNotifications: [true],
      marginCallNotifications: [true],
      reportNotifications: [true],
      
      // Display Preferences
      theme: ['light'],
      language: ['en'],
      dateFormat: ['DD/MM/YYYY'],
      currency: ['USD'],
      
      // Dashboard Preferences
      defaultView: ['dashboard'],
      showWelcomeMessage: [true],
      
      // Alert Thresholds
      riskAlertThreshold: [75],
      marginCallThreshold: [80]
    });

    // Track form changes
    this.settingsForm.valueChanges.subscribe(() => {
      this.hasChanges = true;
    });
  }

  /**
   * Load user preferences from backend
   */
  loadPreferences(): void {
    this.loading = true;
    this.userService.getPreferences().subscribe({
      next: (response) => {
        this.preferences = response.data!;
        this.populateForm();
        this.loading = false;
        this.hasChanges = false;
      },
      error: (error) => {
        console.error('Failed to load preferences:', error);
        this.showMessage('Failed to load settings', true);
        this.loading = false;
      }
    });
  }

  /**
   * Populate form with loaded preferences
   */
  private populateForm(): void {
    if (this.preferences) {
      this.settingsForm.patchValue({
        emailNotifications: this.preferences.emailNotifications,
        alertNotifications: this.preferences.alertNotifications,
        marginCallNotifications: this.preferences.marginCallNotifications,
        reportNotifications: this.preferences.reportNotifications,
        theme: this.preferences.theme,
        language: this.preferences.language,
        dateFormat: this.preferences.dateFormat,
        currency: this.preferences.currency,
        defaultView: this.preferences.defaultView,
        showWelcomeMessage: this.preferences.showWelcomeMessage,
        riskAlertThreshold: this.preferences.riskAlertThreshold,
        marginCallThreshold: this.preferences.marginCallThreshold
      }, { emitEvent: false });
    }
  }

  /**
   * Save settings
   */
  saveSettings(): void {
    if (!this.hasChanges) {
      this.showMessage('No changes to save');
      return;
    }

    this.loading = true;
    const request: UserPreferencesRequest = this.settingsForm.value;

    this.userService.updatePreferences(request).subscribe({
      next: (response) => {
        this.preferences = response.data!;
        this.hasChanges = false;
        this.loading = false;
        this.showMessage('Settings saved successfully');
      },
      error: (error) => {
        console.error('Failed to save settings:', error);
        const errorMsg = error.error?.message || 'Failed to save settings';
        this.showMessage(errorMsg, true);
        this.loading = false;
      }
    });
  }

  /**
   * Reset to default settings
   */
  resetToDefaults(): void {
    const dialogRef = this.dialog.open(ConfirmResetDialog, {
      width: '400px'
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.applyDefaults();
      }
    });
  }

  /**
   * Apply default settings
   */
  private applyDefaults(): void {
    this.settingsForm.patchValue({
      emailNotifications: true,
      alertNotifications: true,
      marginCallNotifications: true,
      reportNotifications: true,
      theme: 'light',
      language: 'en',
      dateFormat: 'DD/MM/YYYY',
      currency: 'USD',
      defaultView: 'dashboard',
      showWelcomeMessage: true,
      riskAlertThreshold: 75,
      marginCallThreshold: 80
    });
    this.hasChanges = true;
    this.showMessage('Default settings applied. Click Save to confirm.');
  }

  /**
   * Discard changes and reload
   */
  discardChanges(): void {
    this.populateForm();
    this.hasChanges = false;
    this.showMessage('Changes discarded');
  }

  /**
   * Format slider value for display
   */
  formatSliderValue(value: number): string {
    return `${value}%`;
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

// ==================== CONFIRMATION DIALOG ====================

@Component({
  selector: 'confirm-reset-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>Reset to Defaults?</h2>
    <mat-dialog-content>
      <p>Are you sure you want to reset all settings to their default values?</p>
      <p>This action cannot be undone until you save.</p>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancel</button>
      <button mat-raised-button color="warn" [mat-dialog-close]="true">Reset</button>
    </mat-dialog-actions>
  `
})
export class ConfirmResetDialog {}