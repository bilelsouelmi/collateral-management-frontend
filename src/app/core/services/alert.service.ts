// src/app/core/services/alert.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject, timer } from 'rxjs';
import { map, tap, switchMap } from 'rxjs/operators';
import { 
  Alert, 
  AlertStatistics, 
  AlertRequest, 
  AlertSearchRequest, 
  AlertDashboardResponse,
  AlertType,
  AlertSeverity 
} from '../models/alert';
import { ApiResponse } from '../models/api-response';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AlertService {
  private apiUrl = `${environment.apiUrl}/alerts`;
  
  // Real-time updates
  private unreadCountSubject = new BehaviorSubject<number>(0);
  public unreadCount$ = this.unreadCountSubject.asObservable();
  
  private alertsSubject = new BehaviorSubject<Alert[]>([]);
  public alerts$ = this.alertsSubject.asObservable();

  constructor(private http: HttpClient) {
    // Poll for unread count every 30 seconds
    timer(0, 30000).pipe(
      switchMap(() => this.getUnreadAlertCount())
    ).subscribe(count => {
      this.unreadCountSubject.next(count);
    });
  }

  /**
   * Get user alerts with optional filtering
   */
  getUserAlerts(unreadOnly: boolean = false): Observable<Alert[]> {
    const params = new HttpParams().set('unreadOnly', unreadOnly.toString());
    
    return this.http.get<Alert[]>(`${this.apiUrl}`, { params }).pipe(
      tap(alerts => this.alertsSubject.next(alerts))
    );
  }

  /**
   * Get specific alert details
   */
  getAlertDetails(alertId: number): Observable<Alert> {
    return this.http.get<Alert>(`${this.apiUrl}/${alertId}`);
  }

  /**
   * Mark alert as read
   */
  markAlertAsRead(alertId: number): Observable<Alert> {
    return this.http.post<Alert>(`${this.apiUrl}/${alertId}/read`, {}).pipe(
      tap(() => {
        // Update local state
        const currentAlerts = this.alertsSubject.value;
        const updatedAlerts = currentAlerts.map(alert => 
          alert.id === alertId ? { ...alert, isRead: true, isUnread: false } : alert
        );
        this.alertsSubject.next(updatedAlerts);
        
        // Update unread count
        this.refreshUnreadCount();
      })
    );
  }

  /**
   * Mark all alerts as read
   */
  markAllAlertsAsRead(): Observable<string> {
    return this.http.post(`${this.apiUrl}/read-all`, {}, { responseType: 'text' }).pipe(
      tap(() => {
        // Update local state
        const currentAlerts = this.alertsSubject.value;
        const updatedAlerts = currentAlerts.map(alert => 
          ({ ...alert, isRead: true, isUnread: false })
        );
        this.alertsSubject.next(updatedAlerts);
        
        // Reset unread count
        this.unreadCountSubject.next(0);
      })
    );
  }

  /**
   * Get unread alert count
   */
  getUnreadAlertCount(): Observable<number> {
    return this.http.get<number>(`${this.apiUrl}/count/unread`);
  }

  /**
   * Get critical alerts
   */
  getCriticalAlerts(): Observable<Alert[]> {
    return this.http.get<Alert[]>(`${this.apiUrl}/critical`);
  }

  /**
   * Get alerts by type
   */
  getAlertsByType(alertType: AlertType): Observable<Alert[]> {
    return this.http.get<Alert[]>(`${this.apiUrl}/type/${alertType}`);
  }

  /**
   * Get alerts by severity
   */
  getAlertsBySeverity(severity: AlertSeverity): Observable<Alert[]> {
    return this.http.get<Alert[]>(`${this.apiUrl}/severity/${severity}`);
  }

  /**
   * Get alert statistics
   */
  getAlertStatistics(): Observable<AlertStatistics> {
    return this.http.get<AlertStatistics>(`${this.apiUrl}/statistics`);
  }

  /**
   * Search alerts with advanced criteria
   */
  searchAlerts(searchRequest: AlertSearchRequest): Observable<Alert[]> {
    return this.http.post<Alert[]>(`${this.apiUrl}/search`, searchRequest);
  }

  /**
   * Create manual alert (admin function)
   */
  createAlert(alertRequest: AlertRequest): Observable<Alert> {
    return this.http.post<Alert>(`${this.apiUrl}`, alertRequest);
  }

  /**
   * Create test alerts (development only)
   */
  createTestAlerts(): Observable<string> {
    return this.http.post(`${this.apiUrl}/test/create`, {}, { responseType: 'text' });
  }

  /**
   * Delete old alerts (admin function)
   */
  deleteOldAlerts(daysToKeep: number): Observable<string> {
    return this.http.delete(`${this.apiUrl}/cleanup/${daysToKeep}`, { responseType: 'text' });
  }

  /**
   * Refresh unread count
   */
  refreshUnreadCount(): void {
    this.getUnreadAlertCount().subscribe(count => {
      this.unreadCountSubject.next(count);
    });
  }

  /**
   * Refresh alerts list
   */
  refreshAlerts(): void {
    this.getUserAlerts().subscribe();
  }

  /**
   * Get severity color class
   */
  getSeverityColor(severity: AlertSeverity): string {
    switch (severity) {
      case AlertSeverity.CRITICAL:
        return 'text-red-600 bg-red-50';
      case AlertSeverity.HIGH:
        return 'text-orange-600 bg-orange-50';
      case AlertSeverity.MEDIUM:
        return 'text-yellow-600 bg-yellow-50';
      case AlertSeverity.LOW:
        return 'text-blue-600 bg-blue-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  }

  /**
   * Get severity badge color
   */
  getSeverityBadgeColor(severity: AlertSeverity): string {
    switch (severity) {
      case AlertSeverity.CRITICAL:
        return 'bg-red-100 text-red-800';
      case AlertSeverity.HIGH:
        return 'bg-orange-100 text-orange-800';
      case AlertSeverity.MEDIUM:
        return 'bg-yellow-100 text-yellow-800';
      case AlertSeverity.LOW:
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }

  /**
   * Get type icon
   */
  getTypeIcon(type: AlertType): string {
    switch (type) {
      case AlertType.THRESHOLD_BREACH:
        return 'warning';
      case AlertType.MARGIN_CALL:
        return 'account_balance';
      case AlertType.PORTFOLIO_LIMIT:
        return 'folder_open';
      case AlertType.VALUATION_STALE:
        return 'schedule';
      case AlertType.RISK_LIMIT_EXCEEDED:
        return 'error_outline';
      case AlertType.ASSET_MATURITY:
        return 'event';
      case AlertType.SYSTEM_ERROR:
        return 'bug_report';
      case AlertType.MARKET_VOLATILITY:
        return 'trending_down';
      case AlertType.COMPLIANCE_VIOLATION:
        return 'gavel';
      case AlertType.CREDIT_RATING_CHANGE:
        return 'star_rate';
      default:
        return 'notification_important';
    }
  }

  /**
   * Format relative time
   */
  formatTimeAgo(minutes: number): string {
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${Math.floor(minutes)}m ago`;
    if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`;
    return `${Math.floor(minutes / 1440)}d ago`;
  }

  /**
   * Check if alert needs immediate attention
   */
  needsImmediateAttention(alert: Alert): boolean {
    return alert.severity === AlertSeverity.CRITICAL || 
           alert.severity === AlertSeverity.HIGH ||
           alert.type === AlertType.MARGIN_CALL ||
           alert.type === AlertType.SYSTEM_ERROR;
  }
}