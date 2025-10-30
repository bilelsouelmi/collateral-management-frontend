// src/app/core/models/alert.ts
export enum AlertType {
  THRESHOLD_BREACH = 'THRESHOLD_BREACH',
  MARGIN_CALL = 'MARGIN_CALL',
  PORTFOLIO_LIMIT = 'PORTFOLIO_LIMIT',
  VALUATION_STALE = 'VALUATION_STALE',
  RISK_LIMIT_EXCEEDED = 'RISK_LIMIT_EXCEEDED',
  ASSET_MATURITY = 'ASSET_MATURITY',
  SYSTEM_ERROR = 'SYSTEM_ERROR',
  MARKET_VOLATILITY = 'MARKET_VOLATILITY',
  COMPLIANCE_VIOLATION = 'COMPLIANCE_VIOLATION',
  CREDIT_RATING_CHANGE = 'CREDIT_RATING_CHANGE'
}

export enum AlertSeverity {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

export interface Alert {
  id: number;
  title: string;
  message: string;
  type: AlertType;
  typeName: string;
  severity: AlertSeverity;
  severityName: string;
  createdAt: string;
  triggeredAt: string;
  isRead: boolean;
  isUnread: boolean;
  isCritical: boolean;
  requiresImmediateAttention: boolean;
  userId: number;
  userName: string;
  userFullName: string;
  minutesSinceTriggered: number;
  timeAgo: string;
}

export interface AlertStatistics {
  totalAlerts: number;
  unreadAlerts: number;
  criticalAlerts: number;
  highAlerts: number;
}

export interface AlertRequest {
  title: string;
  message: string;
  type: AlertType;
  severity: AlertSeverity;
  targetUserId?: number;
}

export interface AlertSearchRequest {
  searchTerm?: string;
  titleSearch?: string;
  messageSearch?: string;
  searchMode?: string;
  caseSensitive?: boolean;
  types?: AlertType[];
  excludeTypes?: AlertType[];
  severities?: AlertSeverity[];
  isRead?: boolean;
  createdAfter?: string;
  createdBefore?: string;
  triggeredAfter?: string;
  triggeredBefore?: string;
  userIds?: number[];
  usernames?: string[];
  ownedByCurrentUser?: boolean;
  sortBy?: string;
  sortDirection?: string;
  page?: number;
  size?: number;
  maxResults?: number;
}

export interface DailyAlertCount {
  date: string;
  totalAlerts: number;
  criticalAlerts: number;
  resolvedAlerts: number;
}

export interface AlertDashboardResponse {
  totalAlerts: number;
  unreadAlerts: number;
  criticalAlertsCount: number;
  highPriorityAlerts: number;
  overdueAlerts: number;
  recentAlerts: Alert[];
  criticalAlertsList: Alert[];
  alertsByType: { [key: string]: number };
  alertsBySeverity: { [key: string]: number };
  alertsByStatus: { [key: string]: number };
  alertTrend: DailyAlertCount[];
  averageResponseTimeHours: number;
  alertResolutionRate: number;
  lastRefreshed: string;
  systemHealthStatus: string;
  systemHealthIssues: string[];
  systemRecommendations: string[];
}