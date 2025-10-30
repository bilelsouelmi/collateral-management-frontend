// src/app/features/alerts/alert-notification-badge/alert-notification-badge.component.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { Subject, Observable } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AlertService } from '../../../core/services/alert.service';

@Component({
  selector: 'app-alert-notification-badge',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './alert-notification-badge.component.html',
  styleUrls: ['./alert-notification-badge.component.css']
})
export class AlertNotificationBadgeComponent implements OnInit, OnDestroy {
  unreadCount$!: Observable<number>;
  
  private destroy$ = new Subject<void>();

  constructor(
    private alertService: AlertService,
    private router: Router
  ) {
    // Initialize the observable in the constructor
    this.unreadCount$ = this.alertService.unreadCount$;
  }

  ngOnInit(): void {
    // Component will automatically receive updates via the service's observable
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Navigate to alerts page
   */
  goToAlerts(): void {
    this.router.navigate(['/alerts']);
  }

  /**
   * Format count display
   */
  formatCount(count: number): string {
    if (count > 99) return '99+';
    return count.toString();
  }
}