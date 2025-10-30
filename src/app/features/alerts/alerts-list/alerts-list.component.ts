// src/app/features/alerts/alerts-list/alerts-list.component.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil, debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { AlertService } from '../../../core/services/alert.service';
import { Alert, AlertType, AlertSeverity, AlertSearchRequest } from '../../../core/models/alert';

@Component({
  selector: 'app-alerts-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, DatePipe],
  templateUrl: './alerts-list.component.html',
  styleUrls: ['./alerts-list.component.css']
})
export class AlertsListComponent implements OnInit, OnDestroy {
  alerts: Alert[] = [];
  filteredAlerts: Alert[] = [];
  loading = false;
  error: string | null = null;
  
  // Filter properties
  searchTerm = '';
  selectedType: AlertType | '' = '';
  selectedSeverity: AlertSeverity | '' = '';
  showUnreadOnly = false;
  
  // Pagination
  currentPage = 1;
  pageSize = 20;
  totalAlerts = 0;
  
  // Enums for template
  AlertType = AlertType;
  AlertSeverity = AlertSeverity;
  
  // Make Math available to template
  Math = Math;
  
  // Helper arrays for dropdowns
  alertTypes = Object.values(AlertType);
  alertSeverities = Object.values(AlertSeverity);
  
  private destroy$ = new Subject<void>();
  private searchSubject = new Subject<string>();

  constructor(
    private alertService: AlertService,
    private router: Router
  ) {
    // Setup search debouncing
    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(searchTerm => {
      this.searchTerm = searchTerm;
      this.applyFilters();
    });
  }

  ngOnInit(): void {
    this.loadAlerts();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Load alerts from service
   */
  loadAlerts(): void {
    this.loading = true;
    this.error = null;
    
    this.alertService.getUserAlerts().pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (alerts) => {
        this.alerts = alerts;
        this.totalAlerts = alerts.length;
        this.applyFilters();
        this.loading = false;
      },
      error: (error) => {
        this.error = 'Failed to load alerts. Please try again.';
        this.loading = false;
        console.error('Error loading alerts:', error);
      }
    });
  }

  /**
   * Apply filters to alerts list
   */
  applyFilters(): void {
    let filtered = [...this.alerts];
    
    // Search filter
    if (this.searchTerm.trim()) {
      const search = this.searchTerm.toLowerCase();
      filtered = filtered.filter(alert => 
        alert.title.toLowerCase().includes(search) ||
        alert.message.toLowerCase().includes(search) ||
        alert.typeName.toLowerCase().includes(search)
      );
    }
    
    // Type filter
    if (this.selectedType) {
      filtered = filtered.filter(alert => alert.type === this.selectedType);
    }
    
    // Severity filter
    if (this.selectedSeverity) {
      filtered = filtered.filter(alert => alert.severity === this.selectedSeverity);
    }
    
    // Unread filter
    if (this.showUnreadOnly) {
      filtered = filtered.filter(alert => alert.isUnread);
    }
    
    this.filteredAlerts = filtered;
    this.currentPage = 1; // Reset to first page when filtering
  }

  /**
   * Handle search input
   */
  onSearchChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.searchSubject.next(target.value);
  }

  /**
   * Handle type filter change
   */
  onTypeFilterChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.selectedType = target.value as AlertType || '';
    this.applyFilters();
  }

  /**
   * Handle severity filter change
   */
  onSeverityFilterChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.selectedSeverity = target.value as AlertSeverity || '';
    this.applyFilters();
  }

  /**
   * Toggle unread filter
   */
  toggleUnreadFilter(): void {
    this.showUnreadOnly = !this.showUnreadOnly;
    this.applyFilters();
  }

  /**
   * Clear all filters
   */
  clearFilters(): void {
    this.searchTerm = '';
    this.selectedType = '';
    this.selectedSeverity = '';
    this.showUnreadOnly = false;
    this.applyFilters();
  }

  /**
   * Get paginated alerts
   */
  getPaginatedAlerts(): Alert[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    return this.filteredAlerts.slice(startIndex, endIndex);
  }

  /**
   * Get total pages
   */
  getTotalPages(): number {
    return Math.ceil(this.filteredAlerts.length / this.pageSize);
  }

  /**
   * Go to specific page
   */
  goToPage(page: number): void {
    if (page >= 1 && page <= this.getTotalPages()) {
      this.currentPage = page;
    }
  }

  /**
   * View alert details
   */
  viewAlert(alert: Alert): void {
    // Mark as read if unread
    if (alert.isUnread) {
      this.markAsRead(alert);
    }
    
    this.router.navigate(['/alerts', alert.id]);
  }

  /**
   * Mark alert as read
   */
  markAsRead(alert: Alert): void {
    if (alert.isRead) return;
    
    this.alertService.markAlertAsRead(alert.id).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (updatedAlert) => {
        // Update local state
        const index = this.alerts.findIndex(a => a.id === alert.id);
        if (index !== -1) {
          this.alerts[index] = updatedAlert;
          this.applyFilters();
        }
      },
      error: (error) => {
        console.error('Error marking alert as read:', error);
      }
    });
  }

  /**
   * Mark all alerts as read
   */
  markAllAsRead(): void {
    this.alertService.markAllAlertsAsRead().pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: () => {
        // Update local state
        this.alerts = this.alerts.map(alert => ({
          ...alert,
          isRead: true,
          isUnread: false
        }));
        this.applyFilters();
      },
      error: (error) => {
        this.error = 'Failed to mark all alerts as read.';
        console.error('Error marking all alerts as read:', error);
      }
    });
  }

  /**
   * Refresh alerts
   */
  refresh(): void {
    this.loadAlerts();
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
   * Check if there are unread alerts
   */
  hasUnreadAlerts(): boolean {
    return this.filteredAlerts.some(alert => alert.isUnread);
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
   * Format display text for severity
   */
  formatSeverityDisplay(severity: AlertSeverity): string {
    return severity.charAt(0).toUpperCase() + severity.slice(1).toLowerCase();
  }
}