// File: src/app/features/margin-calls/margin-call-detail/margin-call-detail.component.ts
// Component for detailed view of individual margin calls - Fixed initialization

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDividerModule } from '@angular/material/divider';
import { Subject, takeUntil, Observable } from 'rxjs';

import { MarginCallService } from '../../../core/services/margin-call.service';
import { MarginCall, MarginCallStatus } from '../../../core/models/margin-call';

@Component({
  selector: 'app-margin-call-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatTooltipModule,
    MatDividerModule
  ],
  templateUrl: './margin-call-detail.component.html',
  styleUrls: ['./margin-call-detail.component.css']
})
export class MarginCallDetailComponent implements OnInit, OnDestroy {
  marginCall: MarginCall | null = null;
  
  // Initialize these as observables after service injection
  loading$!: Observable<boolean>;
  error$!: Observable<string | null>;
  
  private destroy$ = new Subject<void>();
  private marginCallId: number | null = null;

  constructor(
    private marginCallService: MarginCallService,
    private route: ActivatedRoute,
    private router: Router,
    private snackBar: MatSnackBar
  ) {
    // Initialize observables after service injection
    this.loading$ = this.marginCallService.loading$;
    this.error$ = this.marginCallService.error$;
  }

  ngOnInit(): void {
    this.route.params
      .pipe(takeUntil(this.destroy$))
      .subscribe(params => {
        this.marginCallId = +params['id'];
        if (this.marginCallId) {
          this.loadMarginCallDetails();
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ==================== DATA LOADING ====================

  loadMarginCallDetails(): void {
    if (!this.marginCallId) return;

    this.marginCallService.getMarginCallDetails(this.marginCallId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (marginCall) => {
          this.marginCall = marginCall;
        },
        error: (error) => {
          this.showError('Failed to load margin call details: ' + error.message);
        }
      });
  }

  refreshData(): void {
    this.marginCallService.clearError();
    this.loadMarginCallDetails();
  }

  // ==================== ACTIONS ====================

  acknowledgeMarginCall(): void {
    if (!this.marginCall || this.marginCall.status !== MarginCallStatus.PENDING) {
      this.showError('Only pending margin calls can be acknowledged');
      return;
    }

    this.marginCallService.acknowledgeMarginCall(this.marginCall.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (updatedMarginCall) => {
          this.marginCall = updatedMarginCall;
          this.showSuccess('Margin call acknowledged successfully');
        },
        error: (error) => {
          this.showError('Failed to acknowledge margin call: ' + error.message);
        }
      });
  }

  resolveMarginCall(): void {
    if (!this.marginCall || this.marginCall.status === MarginCallStatus.RESOLVED) {
      this.showError('Margin call is already resolved');
      return;
    }

    this.marginCallService.resolveMarginCall(this.marginCall.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (updatedMarginCall) => {
          this.marginCall = updatedMarginCall;
          this.showSuccess('Margin call resolved successfully');
        },
        error: (error) => {
          this.showError('Failed to resolve margin call: ' + error.message);
        }
      });
  }

  goBack(): void {
    this.router.navigate(['/margin-calls']);
  }

  // ==================== UI HELPERS ====================

  getStatusColor(status: string): string {
    return this.marginCallService.getStatusColor(status);
  }

  getUrgencyLevel(): string {
    if (!this.marginCall) return 'LOW';
    return this.marginCallService.getUrgencyLevel(this.marginCall);
  }

  getUrgencyColor(): string {
    return this.marginCallService.getUrgencyColor(this.getUrgencyLevel());
  }

  isOverdue(): boolean {
    if (!this.marginCall) return false;
    return this.marginCallService.isOverdue(this.marginCall);
  }

  getDaysUntilDue(): number {
    if (!this.marginCall) return 0;
    return this.marginCallService.getDaysUntilDue(this.marginCall);
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  formatDateOnly(date: string): string {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  canAcknowledge(): boolean {
    return this.marginCall?.status === MarginCallStatus.PENDING;
  }

  canResolve(): boolean {
    return this.marginCall?.status !== MarginCallStatus.RESOLVED;
  }

  getShortfallPercentage(): number {
    if (!this.marginCall || this.marginCall.requiredMargin === 0) return 0;
    return (this.marginCall.shortfall / this.marginCall.requiredMargin) * 100;
  }

  getCoveragePercentage(): number {
    if (!this.marginCall || this.marginCall.requiredMargin === 0) return 0;
    return (this.marginCall.currentMargin / this.marginCall.requiredMargin) * 100;
  }

  getRecommendedAction(): string {
    if (!this.marginCall) return '';
    
    if (this.isOverdue()) {
      return 'Immediate action required - margin call is overdue';
    } else if (this.getDaysUntilDue() <= 1) {
      return 'Add collateral or reduce exposure within 24 hours';
    } else {
      return 'Review portfolio positions and prepare additional collateral';
    }
  }

  // ==================== PRIVATE METHODS ====================

  private showSuccess(message: string): void {
    this.snackBar.open(message, 'Close', {
      duration: 5000,
      panelClass: ['success-snackbar']
    });
  }

  private showError(message: string): void {
    this.snackBar.open(message, 'Close', {
      duration: 7000,
      panelClass: ['error-snackbar']
    });
  }
}