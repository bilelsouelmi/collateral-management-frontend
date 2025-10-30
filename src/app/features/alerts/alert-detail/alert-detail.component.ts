// src/app/features/alerts/alert-detail/alert-detail.component.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule, DatePipe, Location } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AlertService } from '../../../core/services/alert.service';
import { Alert, AlertType, AlertSeverity } from '../../../core/models/alert';

@Component({
  selector: 'app-alert-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, DatePipe],
  templateUrl: './alert-detail.component.html',
  styleUrls: ['./alert-detail.component.css']
})
export class AlertDetailComponent implements OnInit, OnDestroy {
  alert: Alert | null = null;
  loading = false;
  error: string | null = null;
  alertId: number;

  // Enums for template
  AlertType = AlertType;
  AlertSeverity = AlertSeverity;

  private destroy$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private location: Location,
    private alertService: AlertService
  ) {
    this.alertId = +this.route.snapshot.paramMap.get('id')!;
  }

  ngOnInit(): void {
    if (this.alertId) {
      this.loadAlertDetails();
    } else {
      this.error = 'Invalid alert ID';
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Load alert details
   */
  loadAlertDetails(): void {
    this.loading = true;
    this.error = null;

    this.alertService.getAlertDetails(this.alertId).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (alert) => {
        this.alert = alert;
        this.loading = false;
        
        // Mark as read if unread
        if (alert.isUnread) {
          this.markAsRead();
        }
      },
      error: (error) => {
        this.error = 'Failed to load alert details. Please try again.';
        this.loading = false;
        console.error('Error loading alert details:', error);
      }
    });
  }

  /**
   * Mark alert as read
   */
  markAsRead(): void {
    if (!this.alert || this.alert.isRead) return;

    this.alertService.markAlertAsRead(this.alert.id).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (updatedAlert) => {
        this.alert = updatedAlert;
      },
      error: (error) => {
        console.error('Error marking alert as read:', error);
      }
    });
  }

  /**
   * Go back to alerts list
   */
  goBack(): void {
    this.location.back();
  }

  /**
   * Navigate to alerts list
   */
  goToAlertsList(): void {
    this.router.navigate(['/alerts']);
  }

  /**
   * Get severity color class
   */
  getSeverityColor(severity: AlertSeverity): string {
    return this.alertService.getSeverityColor(severity);
  }

  /**
   * Get severity badge color
   */
  getSeverityBadgeColor(severity: AlertSeverity): string {
    return this.alertService.getSeverityBadgeColor(severity);
  }

  /**
   * Get type icon
   */
  getTypeIcon(type: AlertType): string {
    return this.alertService.getTypeIcon(type);
  }

  /**
   * Check if alert needs immediate attention
   */
  needsImmediateAttention(alert: Alert): boolean {
    return this.alertService.needsImmediateAttention(alert);
  }

  /**
   * Get priority level description
   */
  getPriorityDescription(alert: Alert): string {
    if (alert.severity === AlertSeverity.CRITICAL) {
      return 'Critical priority - requires immediate attention';
    } else if (alert.severity === AlertSeverity.HIGH) {
      return 'High priority - should be addressed soon';
    } else if (alert.severity === AlertSeverity.MEDIUM) {
      return 'Medium priority - review when convenient';
    } else {
      return 'Low priority - informational';
    }
  }

  /**
   * Get recommended actions based on alert type
   */
  getRecommendedActions(alert: Alert): string[] {
    const actions: string[] = [];

    switch (alert.type) {
      case AlertType.MARGIN_CALL:
        actions.push('Review portfolio positions');
        actions.push('Consider adding additional collateral');
        actions.push('Contact your risk manager');
        actions.push('Evaluate position reduction options');
        break;

      case AlertType.THRESHOLD_BREACH:
        actions.push('Review risk thresholds');
        actions.push('Analyze portfolio composition');
        actions.push('Consider rebalancing strategy');
        break;

      case AlertType.PORTFOLIO_LIMIT:
        actions.push('Review portfolio concentration');
        actions.push('Consider diversification');
        actions.push('Evaluate limit adjustments');
        break;

      case AlertType.ASSET_MATURITY:
        actions.push('Plan for asset maturity');
        actions.push('Consider reinvestment options');
        actions.push('Review replacement assets');
        break;

      case AlertType.VALUATION_STALE:
        actions.push('Update asset valuations');
        actions.push('Contact data providers');
        actions.push('Review pricing sources');
        break;

      case AlertType.SYSTEM_ERROR:
        actions.push('Contact technical support');
        actions.push('Check system status');
        actions.push('Review error logs');
        break;

      case AlertType.RISK_LIMIT_EXCEEDED:
        actions.push('Immediate risk assessment required');
        actions.push('Review position sizing');
        actions.push('Consider immediate action');
        break;

      case AlertType.MARKET_VOLATILITY:
        actions.push('Monitor market conditions');
        actions.push('Review hedging strategies');
        actions.push('Assess portfolio sensitivity');
        break;

      case AlertType.COMPLIANCE_VIOLATION:
        actions.push('Contact compliance team');
        actions.push('Document violation details');
        actions.push('Implement corrective measures');
        break;

      case AlertType.CREDIT_RATING_CHANGE:
        actions.push('Review affected positions');
        actions.push('Assess credit exposure');
        actions.push('Consider position adjustments');
        break;

      default:
        actions.push('Review alert details');
        actions.push('Contact support if needed');
        break;
    }

    return actions;
  }

  /**
   * Get urgency indicator
   */
  getUrgencyLevel(alert: Alert): { level: string; color: string; description: string } {
    if (alert.severity === AlertSeverity.CRITICAL || alert.type === AlertType.MARGIN_CALL) {
      return {
        level: 'URGENT',
        color: 'text-red-600 bg-red-50',
        description: 'Requires immediate attention'
      };
    } else if (alert.severity === AlertSeverity.HIGH) {
      return {
        level: 'HIGH',
        color: 'text-orange-600 bg-orange-50',
        description: 'Should be addressed soon'
      };
    } else if (alert.severity === AlertSeverity.MEDIUM) {
      return {
        level: 'MEDIUM',
        color: 'text-yellow-600 bg-yellow-50',
        description: 'Review when convenient'
      };
    } else {
      return {
        level: 'LOW',
        color: 'text-blue-600 bg-blue-50',
        description: 'Informational'
      };
    }
  }

  /**
   * Format display text for type
   */
  formatTypeDisplay(type: AlertType): string {
    return type.replace(/_/g, ' ')
              .toLowerCase()
              .replace(/\b\w/g, l => l.toUpperCase());
  }

  /**
   * Calculate time since alert
   */
  getTimeSinceAlert(alert: Alert): string {
    const minutes = alert.minutesSinceTriggered;
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${Math.floor(minutes)} minute${Math.floor(minutes) !== 1 ? 's' : ''} ago`;
    if (minutes < 1440) {
      const hours = Math.floor(minutes / 60);
      return `${hours} hour${hours !== 1 ? 's' : ''} ago`;
    }
    
    const days = Math.floor(minutes / 1440);
    return `${days} day${days !== 1 ? 's' : ''} ago`;
  }

  /**
   * Check if alert is recent (within last hour)
   */
  isRecentAlert(alert: Alert): boolean {
    return alert.minutesSinceTriggered < 60;
  }

  /**
   * Check if alert is old (older than 24 hours)
   */
  isOldAlert(alert: Alert): boolean {
    return alert.minutesSinceTriggered > 1440;
  }
}