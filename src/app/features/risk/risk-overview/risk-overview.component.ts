// src/app/features/risk/risk-overview/risk-overview.component.ts

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

// Angular Material
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { MatSortModule } from '@angular/material/sort';

// Services & Models
import { RiskService } from '../../../core/services/risk.service';
import { RiskOverview, PortfolioRiskSummary } from '../../../core/models/risk';

@Component({
  selector: 'app-risk-overview',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    MatTooltipModule,
    MatSnackBarModule,
    MatTableModule,
    MatSortModule
  ],
  templateUrl: './risk-overview.component.html',
  styleUrl: './risk-overview.component.css'
})
export class RiskOverviewComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  
  loading = true;
  error: string | null = null;
  
  riskOverview: RiskOverview | null = null;
  
  // Table configuration
  displayedColumns: string[] = [
    'portfolioName', 
    'portfolioType', 
    'totalValue', 
    'riskScore', 
    'riskRating', 
    'valueAtRisk', 
    'volatility',
    'actions'
  ];

  constructor(
    private riskService: RiskService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadRiskOverview();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Load risk overview
   */
  loadRiskOverview(): void {
    this.loading = true;
    this.error = null;

    this.riskService.getRiskOverview()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          this.riskOverview = data;
          this.loading = false;
        },
        error: (error) => {
          this.loading = false;
          this.error = 'Failed to load risk overview';
          this.showError('Failed to load risk data');
          console.error('Risk overview error:', error);
        }
      });
  }

  /**
   * Refresh data
   */
  onRefresh(): void {
    this.loadRiskOverview();
    this.showSuccess('Risk data refreshed');
  }

  /**
   * Navigate to portfolio risk detail
   */
  viewPortfolioRisk(portfolioId: number): void {
    this.router.navigate(['/risk/portfolio', portfolioId]);
  }

  /**
   * Navigate to portfolio detail page
   */
  viewPortfolio(portfolioId: number): void {
    this.router.navigate(['/portfolios', portfolioId]);
  }

  /**
   * Get risk rating color
   */
  getRiskRatingColor(rating: string): string {
    switch (rating?.toUpperCase()) {
      case 'LOW': return 'primary';
      case 'MEDIUM': return 'accent';
      case 'HIGH': return 'warn';
      case 'CRITICAL': return 'warn';
      default: return 'primary';
    }
  }

  /**
   * Get risk rating icon
   */
  getRiskRatingIcon(rating: string): string {
    switch (rating?.toUpperCase()) {
      case 'LOW': return 'check_circle';
      case 'MEDIUM': return 'warning';
      case 'HIGH': return 'error';
      case 'CRITICAL': return 'dangerous';
      default: return 'help';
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
    return `${(value * 100).toFixed(1)}%`;
  }

  /**
   * Format number
   */
  formatNumber(value: number): string {
    if (value == null) return '0';
    return new Intl.NumberFormat('en-US').format(value);
  }

  /**
   * Get time ago
   */
  getTimeAgo(timestamp: string): string {
    if (!timestamp) return 'N/A';
    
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
}