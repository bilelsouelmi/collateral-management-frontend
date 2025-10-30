// src/app/core/services/dashboard.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface DashboardOverview {
  portfolioSummary: PortfolioSummary;
  riskSummary: RiskSummary;
  alertSummary: AlertSummary;
  marginCallSummary: MarginCallSummary;
  recentActivities: RecentActivity[];
  lastUpdated: string;
}

export interface PortfolioSummary {
  totalValue: number;
  totalMargin: number;
  totalPortfolios: number;
  totalAssets: number;
  portfolioBreakdown: PortfolioBreakdown[];
  assetAllocation: AssetAllocation[];
  dailyChange: number;
  dailyChangePercentage: number;
}

export interface PortfolioBreakdown {
  portfolioId: number;
  portfolioName: string;
  portfolioType: string;
  totalValue: number;
  totalMargin: number;
  assetCount: number;
  status: string;
}

export interface AssetAllocation {
  assetType: string;
  displayName: string;
  value: number;
  percentage: number;
  count: number;
  status: string;
}

export interface RiskSummary {
  overallRiskScore: number;
  riskRating: string;
  valueAtRisk: number;
  utilizationPercentage: number;
  portfoliosAtRisk: number;
  riskMetrics: RiskMetric[];
  riskAlerts: RiskAlert[];
  lastCalculated: string;
}

export interface RiskMetric {
  portfolioId: number;
  portfolioName: string;
  currentRisk: number;
  threshold: number;
  status: string;
  methodology: string;
  lastCalculated: string;
}

export interface RiskAlert {
  alertId: number;
  alertType: string;
  severity: string;
  message: string;
  portfolioId: number;
  portfolioName: string;
  triggeredAt: string;
  isRead: boolean;
}

export interface AlertSummary {
  totalAlerts: number;
  criticalAlerts: number;
  highAlerts: number;
  mediumAlerts: number;
  lowAlerts: number;
  unreadAlerts: number;
  recentAlerts: AlertOverview[];
  alertTrends: AlertTrends;
}

export interface AlertOverview {
  id: number;
  type: string;
  severity: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  triggeredAt: string;
  minutesSinceCreated: number;
}

export interface AlertTrends {
  dailyTrends: AlertTrendData[];
  averageAlertsPerDay: number;
  resolutionRate: number;
  averageResolutionTimeMinutes: number;
}

export interface AlertTrendData {
  date: string;
  totalAlerts: number;
  criticalAlerts: number;
  unreadAlerts: number;
}

export interface MarginCallSummary {
  totalMarginCalls: number;
  activeMarginCalls: number;
  overdueMarginCalls: number;
  acknowledgedMarginCalls: number;
  totalShortfall: number;
  averageShortfall: number;
  recentMarginCalls: MarginCallOverview[];
  urgentMarginCalls: UrgentMarginCall[];
}

export interface MarginCallOverview {
  id: number;
  portfolioId: number;
  portfolioName: string;
  requiredMargin: number;
  currentMargin: number;
  shortfall: number;
  status: string;
  dueDate: string;
  isOverdue: boolean;
  daysUntilDue: number;
  urgencyLevel: string;
}

export interface UrgentMarginCall {
  id: number;
  portfolioName: string;
  shortfall: number;
  dueDate: string;
  hoursUntilDue: number;
  urgencyLevel: string;
  recommendedAction: string;
}

export interface RecentActivity {
  activityType: string;
  description: string;
  entityType: string;
  entityId: number;
  entityName: string;
  status: string;
  severity: string;
  icon: string;
  actionUrl: string;
  timestamp: string;
  minutesAgo: number;
}

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private readonly API_URL = environment.apiUrl;

  constructor(private http: HttpClient) {}

  /**
   * Get dashboard overview data
   */
  getDashboardOverview(): Observable<DashboardOverview> {
    return this.http.get<DashboardOverview>(`${this.API_URL}/dashboard/overview`);
  }

  /**
   * Get user dashboard with preferences
   */
  getUserDashboard(): Observable<any> {
    return this.http.get(`${this.API_URL}/dashboard/user`);
  }

  /**
   * Get analytics overview
   */
  getAnalyticsOverview(periodDays: number = 30): Observable<any> {
    return this.http.get(`${this.API_URL}/dashboard/analytics`, {
      params: { periodDays: periodDays.toString() }
    });
  }

  /**
   * Get portfolio summary
   */
  getPortfolioSummary(): Observable<PortfolioSummary> {
    return this.http.get<PortfolioSummary>(`${this.API_URL}/dashboard/portfolio-summary`);
  }

  /**
   * Get risk summary
   */
  getRiskSummary(): Observable<RiskSummary> {
    return this.http.get<RiskSummary>(`${this.API_URL}/dashboard/risk-summary`);
  }

  /**
   * Get alert summary
   */
  getAlertSummary(): Observable<AlertSummary> {
    return this.http.get<AlertSummary>(`${this.API_URL}/dashboard/alert-summary`);
  }

  /**
   * Get margin call summary
   */
  getMarginCallSummary(): Observable<MarginCallSummary> {
    return this.http.get<MarginCallSummary>(`${this.API_URL}/dashboard/margin-call-summary`);
  }

  /**
   * Get recent activities
   */
  getRecentActivities(limit: number = 10): Observable<RecentActivity[]> {
    return this.http.get<RecentActivity[]>(`${this.API_URL}/dashboard/recent-activities`, {
      params: { limit: limit.toString() }
    });
  }
}