// src/app/core/models/report.ts
export interface Report {
  id: number;
  name: string;
  description?: string;
  type: ReportType;
  typeName: string;
  createdAt: string;
  generatedAt?: string;
  isGenerated: boolean;
  isRecent: boolean;
  status: string;
  fileName?: string;
  downloadUrl?: string;
  userId: number;
  userName: string;
  userFullName: string;
  format: string;
  fileSizeBytes?: number;
  generationTimeSeconds?: number;
  progressPercentage?: number;
  portfolioId?: number;
  portfolioName?: string;
  tags?: string[];
  downloadCount: number;
  containsSensitiveData: boolean;
}

export enum ReportType {
  PORTFOLIO_SUMMARY = 'PORTFOLIO_SUMMARY',
  RISK_ANALYSIS = 'RISK_ANALYSIS',
  MARGIN_REPORT = 'MARGIN_REPORT',
  COMPLIANCE_REPORT = 'COMPLIANCE_REPORT',
  VALUATION_REPORT = 'VALUATION_REPORT',
  EXPOSURE_REPORT = 'EXPOSURE_REPORT',
  PERFORMANCE_REPORT = 'PERFORMANCE_REPORT',
  AUDIT_TRAIL = 'AUDIT_TRAIL',
  REGULATORY_FILING = 'REGULATORY_FILING',
  STRESS_TEST_REPORT = 'STRESS_TEST_REPORT'
}

export const ReportTypeLabels: { [key in ReportType]: string } = {
  [ReportType.PORTFOLIO_SUMMARY]: 'Portfolio Summary',
  [ReportType.RISK_ANALYSIS]: 'Risk Analysis',
  [ReportType.MARGIN_REPORT]: 'Margin Report',
  [ReportType.COMPLIANCE_REPORT]: 'Compliance Report',
  [ReportType.VALUATION_REPORT]: 'Valuation Report',
  [ReportType.EXPOSURE_REPORT]: 'Exposure Report',
  [ReportType.PERFORMANCE_REPORT]: 'Performance Report',
  [ReportType.AUDIT_TRAIL]: 'Audit Trail',
  [ReportType.REGULATORY_FILING]: 'Regulatory Filing',
  [ReportType.STRESS_TEST_REPORT]: 'Stress Test Report'
};

export interface CreateReportRequest {
  name: string;
  description?: string;
  type: ReportType;
  portfolioId?: number;
  format?: string;
  scheduleDate?: string;
  parameters?: { [key: string]: any };
}

export interface ReportSearchRequest {
  searchTerm?: string;
  types?: ReportType[];
  statuses?: string[];
  createdAfter?: string;
  createdBefore?: string;
  generatedAfter?: string;
  generatedBefore?: string;
  portfolioIds?: number[];
  page?: number;
  size?: number;
  sortBy?: string;
  sortDirection?: string;
}

export interface BulkReportRequest {
  reportTypes: ReportType[];
  namePrefix?: string;
  description?: string;
  portfolioIds?: number[];
  format?: string;
  generateImmediately?: boolean;
  createZipPackage?: boolean;
  zipPackageName?: string;
  emailOnCompletion?: boolean;
  emailRecipients?: string;
  continueOnError?: boolean;
  maxFailures?: number;
}

export interface BulkReportResponse {
  operationId: string;
  totalReports: number;
  successfulReports: number;
  failedReports: number;
  pendingReports: number;
  status: string;
  progressPercentage: number;
  startedAt: string;
  completedAt?: string;
  estimatedCompletionAt?: string;
  reports: Report[];
  errorMessages: string[];
  zipDownloadUrl?: string;
}

export interface ReportStatistics {
  totalReports: number;
  generatedReports: number;
  pendingReports: number;
  recentReports: number;
  reportsByType: { [key: string]: number };
  reportsByUser: { [key: string]: number };
  reportsByStatus: { [key: string]: number };
  lastGeneratedAt: string;
  reportsGeneratedToday: number;
  reportsGeneratedThisWeek: number;
  reportsGeneratedThisMonth: number;
  generationRate: number;
  averageGenerationTimeMinutes: number;
  peakGenerationHour: string;
  totalUsersWithReports: number;
  averageReportsPerUser: number;
  mostActiveUser: string;
  activeUsersLast30Days: number;
  mostPopularReportType: string;
  systemLoadPercentage: number;
  storageUsageMB: number;
  failedReports: number;
  growthRate: number;
  trendDirection: string;
  performanceTrend: string;
}