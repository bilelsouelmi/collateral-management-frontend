// src/app/features/dashboard/dashboard/dashboard.component.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Subject, interval } from 'rxjs';
import { takeUntil, switchMap, startWith } from 'rxjs/operators';

// Angular Material Modules
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatBadgeModule } from '@angular/material/badge';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

// Services and Models
import { AuthService } from '../../../core/services/auth.service';
import { DashboardService, DashboardOverview, RecentActivity } from '../../../core/services/dashboard.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    MatBadgeModule,
    MatDividerModule,
    MatTooltipModule,
    MatSnackBarModule
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  
  // Loading states
  loading = true;
  error: string | null = null;
  
  // Dashboard data
  dashboardData: DashboardOverview | null = null;
  currentUser: any = null;
  
  // Refresh interval (5 minutes)
  private refreshInterval = 5 * 60 * 1000;

  constructor(
    private dashboardService: DashboardService,
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadCurrentUser();
    this.setupAutoRefresh();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Load current user information
   */
  private loadCurrentUser(): void {
    this.currentUser = this.authService.getCurrentUser();
    if (!this.currentUser) {
      this.authService.loadCurrentUser().subscribe({
        next: (user) => {
          this.currentUser = user;
        },
        error: (error) => {
          console.error('Failed to load user:', error);
        }
      });
    }
  }

  /**
   * Setup auto-refresh for dashboard data
   */
  private setupAutoRefresh(): void {
    interval(this.refreshInterval)
      .pipe(
        startWith(0),
        switchMap(() => this.dashboardService.getDashboardOverview()),
        takeUntil(this.destroy$)
      )
      .subscribe({
        next: (data) => {
          this.dashboardData = data;
          this.loading = false;
          this.error = null;
        },
        error: (error) => {
          this.loading = false;
          this.error = 'Failed to load dashboard data';
          this.showError('Failed to load dashboard data');
          console.error('Dashboard error:', error);
        }
      });
  }

  /**
   * Manual refresh
   */
  onRefresh(): void {
    this.loading = true;
    this.error = null;
    
    this.dashboardService.getDashboardOverview().subscribe({
      next: (data) => {
        this.dashboardData = data;
        this.loading = false;
        this.showSuccess('Dashboard refreshed successfully');
      },
      error: (error) => {
        this.loading = false;
        this.error = 'Failed to refresh dashboard data';
        this.showError('Failed to refresh dashboard data');
        console.error('Refresh error:', error);
      }
    });
  }

  /**
   * Navigate to specific sections
   */
  navigateToPortfolios(): void {
    this.router.navigate(['/portfolios']);
  }

  navigateToAssets(): void {
    this.router.navigate(['/assets']);
  }

  navigateToRisk(): void {
    this.router.navigate(['/risk']);
  }

  navigateToAlerts(): void {
    this.router.navigate(['/alerts']);
  }

  navigateToMarginCalls(): void {
    this.router.navigate(['/margin-calls']);
  }

  navigateToReports(): void {
    this.router.navigate(['/reports']);
  }

  /**
   * Handle portfolio action
   */
  onPortfolioAction(portfolioId: number): void {
    this.router.navigate(['/portfolios', portfolioId]);
  }

  /**
   * Handle alert action
   */
  onAlertAction(alertId: number): void {
    this.router.navigate(['/alerts', alertId]);
  }

  /**
   * Handle margin call action
   */
  onMarginCallAction(marginCallId: number): void {
    this.router.navigate(['/margin-calls', marginCallId]);
  }

  /**
   * Handle recent activity action
   */
  onActivityAction(activity: RecentActivity): void {
    if (activity.actionUrl) {
      this.router.navigate([activity.actionUrl]);
    }
  }

  /**
   * Get risk level color
   */
  getRiskLevelColor(riskRating: string): string {
    switch (riskRating?.toUpperCase()) {
      case 'LOW': return 'primary';
      case 'MEDIUM': return 'accent';
      case 'HIGH': return 'warn';
      case 'CRITICAL': return 'warn';
      default: return 'primary';
    }
  }

  /**
   * Get alert severity color
   */
  getAlertSeverityColor(severity: string): string {
    switch (severity?.toUpperCase()) {
      case 'LOW': return 'primary';
      case 'MEDIUM': return 'accent';
      case 'HIGH': return 'warn';
      case 'CRITICAL': return 'warn';
      default: return 'primary';
    }
  }

  /**
   * Get urgency level color
   */
  getUrgencyLevelColor(urgency: string): string {
    switch (urgency?.toUpperCase()) {
      case 'LOW': return 'primary';
      case 'MEDIUM': return 'accent';
      case 'HIGH': return 'warn';
      case 'CRITICAL': return 'warn';
      default: return 'primary';
    }
  }

  /**
   * Format currency
   */
  formatCurrency(amount: number): string {
    if (amount == null) return '$0';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  }

  /**
   * Format percentage
   */
  formatPercentage(value: number): string {
    if (value == null) return '0%';
    return `${value.toFixed(1)}%`;
  }

  /**
   * Format large numbers
   */
  formatNumber(value: number): string {
    if (value == null) return '0';
    
    if (value >= 1000000) {
      return `${(value / 1000000).toFixed(1)}M`;
    } else if (value >= 1000) {
      return `${(value / 1000).toFixed(1)}K`;
    }
    return value.toString();
  }

  /**
   * Get time ago string
   */
  getTimeAgo(timestamp: string): string {
    const now = new Date();
    const time = new Date(timestamp);
    const diffMs = now.getTime() - time.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    
    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
  }

  /**
   * Show success message
   */
  private showSuccess(message: string): void {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      panelClass: ['success-snackbar']
    });
  }

  /**
   * Show error message
   */
  private showError(message: string): void {
    this.snackBar.open(message, 'Close', {
      duration: 5000,
      panelClass: ['error-snackbar']
    });
  }

  /**
   * Check if user has specific role
   */
  hasRole(role: string): boolean {
    return this.authService.hasRole(role);
  }

  /**
   * Check if user is admin
   */
  isAdmin(): boolean {
    return this.authService.isAdmin();
  }

  /**
   * Check if user is risk officer
   */
  isRiskOfficer(): boolean {
    return this.authService.isRiskOfficer();
  }
}