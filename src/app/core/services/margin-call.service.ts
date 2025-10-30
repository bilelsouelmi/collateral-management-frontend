// File: src/app/core/services/margin-call.service.ts
// Service for handling margin call API operations

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, catchError, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  MarginCall,
  MarginCallOverview,
  MarginCallSummary,
  MarginCallFilter,
  MarginCallStats,
  MarginCalculationResponse,
  MarginCallStatus
} from '../models/margin-call';

@Injectable({
  providedIn: 'root'
})
export class MarginCallService {
  private apiUrl = `${environment.apiUrl}/margin-calls`;
  
  // State management
  private marginCallsSubject = new BehaviorSubject<MarginCall[]>([]);
  private loadingSubject = new BehaviorSubject<boolean>(false);
  private errorSubject = new BehaviorSubject<string | null>(null);

  public marginCalls$ = this.marginCallsSubject.asObservable();
  public loading$ = this.loadingSubject.asObservable();
  public error$ = this.errorSubject.asObservable();

  constructor(private http: HttpClient) {}

  // ==================== API METHODS ====================

  /**
   * Calculate margin requirements for a portfolio
   */
  calculateMarginRequirements(portfolioId: number): Observable<MarginCalculationResponse> {
    this.setLoading(true);
    return this.http.get<MarginCalculationResponse>(`${this.apiUrl}/calculate/${portfolioId}`)
      .pipe(
        tap(() => this.setLoading(false)),
        catchError(this.handleError.bind(this))
      );
  }

  /**
   * Monitor exposure limits for current user
   */
  monitorExposureLimits(): Observable<string> {
    this.setLoading(true);
    return this.http.post<string>(`${this.apiUrl}/monitor-exposure`, {})
      .pipe(
        tap(() => this.setLoading(false)),
        catchError(this.handleError.bind(this))
      );
  }

  /**
   * Get all active margin calls for current user
   */
  getActiveMarginCalls(): Observable<MarginCall[]> {
    this.setLoading(true);
    return this.http.get<MarginCall[]>(`${this.apiUrl}/active`)
      .pipe(
        tap(marginCalls => {
          this.marginCallsSubject.next(marginCalls);
          this.setLoading(false);
        }),
        catchError(this.handleError.bind(this))
      );
  }

  /**
   * Get specific margin call details
   */
  getMarginCallDetails(marginCallId: number): Observable<MarginCall> {
    this.setLoading(true);
    return this.http.get<MarginCall>(`${this.apiUrl}/${marginCallId}`)
      .pipe(
        tap(() => this.setLoading(false)),
        catchError(this.handleError.bind(this))
      );
  }

  /**
   * Acknowledge a margin call
   */
  acknowledgeMarginCall(marginCallId: number): Observable<MarginCall> {
    this.setLoading(true);
    return this.http.post<MarginCall>(`${this.apiUrl}/${marginCallId}/acknowledge`, {})
      .pipe(
        tap(updatedMarginCall => {
          this.updateMarginCallInList(updatedMarginCall);
          this.setLoading(false);
        }),
        catchError(this.handleError.bind(this))
      );
  }

  /**
   * Resolve a margin call
   */
  resolveMarginCall(marginCallId: number): Observable<MarginCall> {
    this.setLoading(true);
    return this.http.post<MarginCall>(`${this.apiUrl}/${marginCallId}/resolve`, {})
      .pipe(
        tap(updatedMarginCall => {
          this.updateMarginCallInList(updatedMarginCall);
          this.setLoading(false);
        }),
        catchError(this.handleError.bind(this))
      );
  }

  /**
   * Get overdue margin calls (Admin only)
   */
  getOverdueMarginCalls(): Observable<MarginCall[]> {
    this.setLoading(true);
    return this.http.get<MarginCall[]>(`${this.apiUrl}/overdue`)
      .pipe(
        tap(() => this.setLoading(false)),
        catchError(this.handleError.bind(this))
      );
  }

  // ==================== UTILITY METHODS ====================

  /**
   * Get urgency level for a margin call
   */
  getUrgencyLevel(marginCall: MarginCall): 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' {
    if (this.isOverdue(marginCall)) {
      return 'CRITICAL';
    }

    const daysUntilDue = this.getDaysUntilDue(marginCall);
    if (daysUntilDue <= 1) {
      return 'HIGH';
    } else if (daysUntilDue <= 3) {
      return 'MEDIUM';
    } else {
      return 'LOW';
    }
  }

  /**
   * Check if margin call is overdue
   */
  isOverdue(marginCall: MarginCall): boolean {
    if (!marginCall.dueDate) return false;
    return new Date() > new Date(marginCall.dueDate) && marginCall.status !== 'RESOLVED';
  }

  /**
   * Get days until due date
   */
  getDaysUntilDue(marginCall: MarginCall): number {
    if (!marginCall.dueDate) return 0;
    const now = new Date();
    const dueDate = new Date(marginCall.dueDate);
    const diffTime = dueDate.getTime() - now.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  /**
   * Get status color for UI
   */
  getStatusColor(status: string): string {
    switch (status) {
      case 'PENDING': return '#ffa726';
      case 'ACKNOWLEDGED': return '#42a5f5';
      case 'RESOLVED': return '#66bb6a';
      case 'OVERDUE': return '#ef5350';
      default: return '#757575';
    }
  }

  /**
   * Get urgency color for UI
   */
  getUrgencyColor(urgencyLevel: string): string {
    switch (urgencyLevel) {
      case 'LOW': return '#66bb6a';
      case 'MEDIUM': return '#ffa726';
      case 'HIGH': return '#ff7043';
      case 'CRITICAL': return '#ef5350';
      default: return '#757575';
    }
  }

  /**
   * Calculate margin call statistics
   */
  calculateStats(marginCalls: MarginCall[]): MarginCallStats {
    const stats: MarginCallStats = {
      totalCount: marginCalls.length,
      activeCount: marginCalls.filter(mc => mc.status !== 'RESOLVED').length,
      overdueCount: marginCalls.filter(mc => this.isOverdue(mc)).length,
      totalShortfall: marginCalls.reduce((sum, mc) => sum + mc.shortfall, 0),
      averageShortfall: 0,
      statusDistribution: []
    };

    stats.averageShortfall = stats.totalCount > 0 ? stats.totalShortfall / stats.totalCount : 0;

    // Calculate status distribution
    const statusCounts = marginCalls.reduce((acc, mc) => {
      acc[mc.status] = (acc[mc.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    stats.statusDistribution = Object.entries(statusCounts).map(([status, count]) => ({
      status: status as any,
      count,
      percentage: (count / stats.totalCount) * 100
    }));

    return stats;
  }

  // ==================== PRIVATE METHODS ====================

  private updateMarginCallInList(updatedMarginCall: MarginCall): void {
    const currentMarginCalls = this.marginCallsSubject.value;
    const index = currentMarginCalls.findIndex(mc => mc.id === updatedMarginCall.id);
    
    if (index !== -1) {
      currentMarginCalls[index] = updatedMarginCall;
      this.marginCallsSubject.next([...currentMarginCalls]);
    }
  }

  private setLoading(loading: boolean): void {
    this.loadingSubject.next(loading);
  }

  private setError(error: string | null): void {
    this.errorSubject.next(error);
  }

  private handleError(error: any): Observable<never> {
    console.error('MarginCallService error:', error);
    
    let errorMessage = 'An error occurred';
    if (error.error?.message) {
      errorMessage = error.error.message;
    } else if (error.message) {
      errorMessage = error.message;
    }

    this.setError(errorMessage);
    this.setLoading(false);
    throw error;
  }

  /**
   * Refresh margin calls data
   */
  refreshMarginCalls(): Observable<MarginCall[]> {
    return this.getActiveMarginCalls();
  }

  /**
   * Clear error state
   */
  clearError(): void {
    this.setError(null);
  }

  /**
   * Reset service state
   */
  reset(): void {
    this.marginCallsSubject.next([]);
    this.setLoading(false);
    this.setError(null);
  }
}