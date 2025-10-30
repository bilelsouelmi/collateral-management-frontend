// src/app/core/services/report.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response';
import { 
  Report, 
  ReportType,
  CreateReportRequest,
  ReportSearchRequest,
  BulkReportRequest,
  BulkReportResponse,
  ReportStatistics
} from '../models/report';

@Injectable({
  providedIn: 'root'
})
export class ReportService {
  private apiUrl = `${environment.apiUrl}${environment.endpoints.reports}`;

  constructor(private http: HttpClient) {}

  /**
   * Generate a new report
   */
  generateReport(request: CreateReportRequest): Observable<ApiResponse<Report>> {
    return this.http.post<ApiResponse<Report>>(this.apiUrl, request);
  }

  /**
   * Generate portfolio summary report
   */
  generatePortfolioSummaryReport(portfolioId: number): Observable<ApiResponse<Report>> {
    return this.http.post<ApiResponse<Report>>(`${this.apiUrl}/portfolio/${portfolioId}/summary`, {});
  }

  /**
   * Generate risk analysis report
   */
  generateRiskAnalysisReport(portfolioId: number): Observable<ApiResponse<Report>> {
    return this.http.post<ApiResponse<Report>>(`${this.apiUrl}/portfolio/${portfolioId}/risk-analysis`, {});
  }

  /**
   * Generate margin report
   */
  generateMarginReport(portfolioId: number): Observable<ApiResponse<Report>> {
    return this.http.post<ApiResponse<Report>>(`${this.apiUrl}/portfolio/${portfolioId}/margin`, {});
  }

  /**
   * Generate compliance report
   */
  generateComplianceReport(): Observable<ApiResponse<Report>> {
    return this.http.post<ApiResponse<Report>>(`${this.apiUrl}/compliance`, {});
  }

  /**
   * Generate bulk reports
   */
  generateBulkReports(request: BulkReportRequest): Observable<ApiResponse<BulkReportResponse>> {
    return this.http.post<ApiResponse<BulkReportResponse>>(`${this.apiUrl}/bulk`, request);
  }

  /**
   * Search reports with advanced filters
   */
  searchReports(searchRequest: ReportSearchRequest): Observable<ApiResponse<Report[]>> {
    return this.http.post<ApiResponse<Report[]>>(`${this.apiUrl}/search`, searchRequest);
  }

  /**
   * Get user's reports with pagination
   */
  getMyReports(page = 0, size = 20, sortBy = 'createdAt', sortDir = 'desc'): Observable<ApiResponse<any>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sortBy', sortBy)
      .set('sortDir', sortDir);

    return this.http.get<ApiResponse<any>>(`${this.apiUrl}/my-reports`, { params });
  }

  /**
   * Get report by ID
   */
  getReport(reportId: number): Observable<ApiResponse<Report>> {
    return this.http.get<ApiResponse<Report>>(`${this.apiUrl}/${reportId}`);
  }

  /**
   * Get reports by type
   */
  getReportsByType(type: ReportType): Observable<ApiResponse<Report[]>> {
    return this.http.get<ApiResponse<Report[]>>(`${this.apiUrl}/type/${type}`);
  }

  /**
   * Get report statistics
   */
  getReportStatistics(): Observable<ApiResponse<ReportStatistics>> {
    return this.http.get<ApiResponse<ReportStatistics>>(`${this.apiUrl}/statistics`);
  }

  /**
   * Download report file
   */
  downloadReport(reportId: number): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/${reportId}/download`, {
      responseType: 'blob'
    });
  }

  /**
   * Delete report
   */
  deleteReport(reportId: number): Observable<ApiResponse<string>> {
    return this.http.delete<ApiResponse<string>>(`${this.apiUrl}/${reportId}`);
  }

  /**
   * Get available report types
   */
  getAvailableReportTypes(): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.apiUrl}/types`);
  }

  /**
   * Get report status
   */
  getReportStatus(reportId: number): Observable<ApiResponse<any>> {
    return this.http.get<ApiResponse<any>>(`${this.apiUrl}/${reportId}/status`);
  }

  /**
   * Utility method to check if report is downloadable
   */
  isReportDownloadable(report: Report): boolean {
    return report.isGenerated && report.status === 'GENERATED' && !!report.fileName;
  }

  /**
   * Utility method to format file size
   */
  formatFileSize(bytes: number): string {
    if (!bytes) return 'Unknown';
    
    const units = ['B', 'KB', 'MB', 'GB'];
    let size = bytes;
    let unitIndex = 0;
    
    while (size >= 1024 && unitIndex < units.length - 1) {
      size /= 1024;
      unitIndex++;
    }
    
    return `${size.toFixed(1)} ${units[unitIndex]}`;
  }

  /**
   * Utility method to get status color
   */
  getStatusColor(status: string): string {
    switch (status?.toUpperCase()) {
      case 'GENERATED': return 'success';
      case 'PENDING': return 'primary';
      case 'FAILED': return 'error';
      case 'IN_PROGRESS': return 'warning';
      default: return 'default';
    }
  }

  /**
   * Utility method to get report type icon
   */
  getReportTypeIcon(type: ReportType): string {
    const iconMap: { [key in ReportType]: string } = {
      [ReportType.PORTFOLIO_SUMMARY]: 'icon-pie-chart',
      [ReportType.RISK_ANALYSIS]: 'icon-trending-down',
      [ReportType.MARGIN_REPORT]: 'icon-dollar-sign',
      [ReportType.COMPLIANCE_REPORT]: 'icon-shield',
      [ReportType.VALUATION_REPORT]: 'icon-tag',
      [ReportType.EXPOSURE_REPORT]: 'icon-eye',
      [ReportType.PERFORMANCE_REPORT]: 'icon-trending-up',
      [ReportType.AUDIT_TRAIL]: 'icon-clock',
      [ReportType.REGULATORY_FILING]: 'icon-file-text',
      [ReportType.STRESS_TEST_REPORT]: 'icon-zap'
    };
    return iconMap[type] || 'icon-file';
  }
}