// src/app/features/risk/portfolio-risk-detail/portfolio-risk-detail.component.ts

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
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
import { MatTabsModule } from '@angular/material/tabs';
import { MatDividerModule } from '@angular/material/divider';

// Services & Models
import { RiskService } from '../../../core/services/risk.service';
import { PortfolioRiskDetail, AssetRisk } from '../../../core/models/risk';

@Component({
  selector: 'app-portfolio-risk-detail',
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
    MatTabsModule,
    MatDividerModule
  ],
  templateUrl: './portfolio-risk-detail.component.html',
  styleUrl: './portfolio-risk-detail.component.css'
})
export class PortfolioRiskDetailComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  
  loading = true;
  calculating = false;
  error: string | null = null;
  
  portfolioId!: number;
  riskDetail: PortfolioRiskDetail | null = null;
  
  // Table configuration
  displayedColumns: string[] = [
    'assetName',
    'assetType',
    'currentValue',
    'percentOfPortfolio',
    'volatility',
    'valueAtRisk',
    'riskRating'
  ];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private riskService: RiskService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.route.params.pipe(takeUntil(this.destroy$)).subscribe(params => {
      this.portfolioId = +params['id'];
      this.loadRiskDetail();
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Load portfolio risk detail
   */
  loadRiskDetail(): void {
    this.loading = true;
    this.error = null;

    this.riskService.getPortfolioRiskDetail(this.portfolioId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          this.riskDetail = data;
          this.loading = false;
        },
        error: (error) => {
          this.loading = false;
          this.error = 'Failed to load portfolio risk details';
          this.showError('Failed to load risk data');
          console.error('Portfolio risk detail error:', error);
        }
      });
  }

  /**
   * Recalculate risk
   */
  onRecalculateRisk(): void {
    this.calculating = true;
    
    this.riskService.calculatePortfolioRisk(this.portfolioId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.calculating = false;
          this.showSuccess('Risk metrics recalculated successfully');
          this.loadRiskDetail();
        },
        error: (error) => {
          this.calculating = false;
          this.showError('Failed to recalculate risk metrics');
          console.error('Risk calculation error:', error);
        }
      });
  }

  /**
   * Navigate back
   */
  onBack(): void {
    this.router.navigate(['/risk']);
  }

  /**
   * Navigate to portfolio
   */
  viewPortfolio(): void {
    this.router.navigate(['/portfolios', this.portfolioId]);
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
    return `${(value * 100).toFixed(2)}%`;
  }

  /**
   * Format decimal
   */
  formatDecimal(value: number, decimals: number = 2): string {
    if (value == null) return '0';
    return value.toFixed(decimals);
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