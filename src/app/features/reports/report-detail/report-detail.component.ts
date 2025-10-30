// src/app/features/reports/report-detail/report-detail.component.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, takeUntil, interval } from 'rxjs';
import { ReportService } from '../../../core/services/report.service';
import { PortfolioService } from '../../../core/services/portfolio.service';
import { Report, ReportTypeLabels } from '../../../core/models/report';
import { Portfolio } from '../../../core/models/portfolio';

@Component({
  selector: 'app-report-detail',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './report-detail.component.html',
  styleUrls: ['./report-detail.component.css']
})
export class ReportDetailComponent implements OnInit, OnDestroy {
  report: Report | null = null;
  portfolio: Portfolio | null = null;
  loading = false;
  error: string | null = null;
  reportId: number | null = null;

  // Status polling for pending reports
  private destroy$ = new Subject<void>();
  private statusPollingInterval = 5000; // 5 seconds
  private isPolling = false;

  ReportTypeLabels = ReportTypeLabels;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private reportService: ReportService,
    private portfolioService: PortfolioService
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      const id = params['id'];
      if (id) {
        this.reportId = parseInt(id, 10);
        this.loadReport();
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadReport(): void {
    if (!this.reportId) return;

    this.loading = true;
    this.error = null;

    this.reportService.getReport(this.reportId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          if (response.success && response.data) {
            this.report = response.data;
            this.loadPortfolioIfNeeded();
            this.startStatusPollingIfNeeded();
          } else {
            this.error = response.message || 'Failed to load report';
          }
          this.loading = false;
        },
        error: (err) => {
          this.error = err.error?.message || 'Error loading report';
          this.loading = false;
          console.error('Error loading report:', err);
        }
      });
  }

  private loadPortfolioIfNeeded(): void {
    if (this.report?.portfolioId) {
      this.portfolioService.getPortfolio(this.report.portfolioId)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (response) => {
            if (response.success && response.data) {
              this.portfolio = response.data;
            }
          },
          error: (err) => {
            console.error('Error loading portfolio:', err);
          }
        });
    }
  }

  private startStatusPollingIfNeeded(): void {
    if (this.report && this.isPendingOrInProgress() && !this.isPolling) {
      this.isPolling = true;
      interval(this.statusPollingInterval)
        .pipe(takeUntil(this.destroy$))
        .subscribe(() => {
          this.refreshReportStatus();
        });
    }
  }

  private refreshReportStatus(): void {
    if (!this.reportId || !this.report) return;

    this.reportService.getReportStatus(this.reportId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          if (response.success && response.data) {
            // Update report status and related fields
            if (this.report) {
              this.report.status = response.data.status;
              this.report.progressPercentage = response.data.progressPercentage;
              this.report.isGenerated = response.data.isGenerated;
              this.report.generatedAt = response.data.generatedAt;
              this.report.fileName = response.data.fileName;
              this.report.downloadUrl = response.data.downloadUrl;
              this.report.fileSizeBytes = response.data.fileSizeBytes;

              // Stop polling if report is no longer pending
              if (!this.isPendingOrInProgress()) {
                this.isPolling = false;
              }
            }
          }
        },
        error: (err) => {
          console.error('Error refreshing report status:', err);
        }
      });
  }

  onDownload(): void {
    if (!this.report || !this.isDownloadable()) {
      this.error = 'Report is not ready for download';
      return;
    }

    this.reportService.downloadReport(this.report.id).subscribe({
      next: (blob) => {
        this.downloadBlob(blob, this.report!.fileName || `report_${this.report!.id}.pdf`);
      },
      error: (err) => {
        this.error = 'Failed to download report';
        console.error('Error downloading report:', err);
      }
    });
  }

  onDelete(): void {
    if (!this.report) return;

    const confirmMessage = `Are you sure you want to delete "${this.report.name}"? This action cannot be undone.`;
    if (confirm(confirmMessage)) {
      this.reportService.deleteReport(this.report.id).subscribe({
        next: (response) => {
          if (response.success) {
            this.router.navigate(['/reports']);
          } else {
            this.error = response.message || 'Failed to delete report';
          }
        },
        error: (err) => {
          this.error = err.error?.message || 'Error deleting report';
          console.error('Error deleting report:', err);
        }
      });
    }
  }

  onRegenerateReport(): void {
    if (!this.report) return;

    // Navigate to generate page with pre-filled data
    this.router.navigate(['/reports/generate'], {
      queryParams: {
        type: this.report.type,
        portfolioId: this.report.portfolioId,
        name: this.report.name + ' (Regenerated)',
        description: this.report.description
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/reports']);
  }

  goToPortfolio(): void {
    if (this.portfolio) {
      this.router.navigate(['/portfolios', this.portfolio.id]);
    }
  }

  private downloadBlob(blob: Blob, filename: string): void {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    window.URL.revokeObjectURL(url);
  }

  // Utility methods
  isDownloadable(): boolean {
    return !!(this.report && this.report.isGenerated && this.report.status === 'GENERATED' && this.report.fileName);
  }

  isPendingOrInProgress(): boolean {
    if (!this.report) return false;
    return this.report.status === 'PENDING' || this.report.status === 'IN_PROGRESS';
  }

  isGenerated(): boolean {
    return !!(this.report && this.report.isGenerated && this.report.status === 'GENERATED');
  }

  isFailed(): boolean {
    return !!(this.report && this.report.status === 'FAILED');
  }

  getStatusClass(): string {
    if (!this.report) return 'status-unknown';
    
    switch (this.report.status?.toUpperCase()) {
      case 'GENERATED': return 'status-generated';
      case 'PENDING': return 'status-pending';
      case 'IN_PROGRESS': return 'status-in-progress';
      case 'FAILED': return 'status-failed';
      default: return 'status-unknown';
    }
  }

  getStatusIcon(): string {
    if (!this.report) return 'icon-help-circle';
    
    switch (this.report.status?.toUpperCase()) {
      case 'GENERATED': return 'icon-check-circle';
      case 'PENDING': return 'icon-clock';
      case 'IN_PROGRESS': return 'icon-loader';
      case 'FAILED': return 'icon-x-circle';
      default: return 'icon-help-circle';
    }
  }

  getTypeDisplayName(): string {
    return this.report ? this.ReportTypeLabels[this.report.type] || this.report.typeName : '';
  }

  getTypeClass(): string {
    if (!this.report) return 'type-default';
    
    const type = this.report.type;
    if (type.includes('RISK')) return 'type-risk';
    if (type.includes('COMPLIANCE') || type.includes('REGULATORY')) return 'type-compliance';
    if (type.includes('PORTFOLIO') || type.includes('PERFORMANCE')) return 'type-portfolio';
    if (type.includes('MARGIN')) return 'type-margin';
    return 'type-default';
  }

  formatFileSize(): string {
    if (!this.report?.fileSizeBytes) return 'Unknown';
    
    const bytes = this.report.fileSizeBytes;
    const units = ['B', 'KB', 'MB', 'GB'];
    let size = bytes;
    let unitIndex = 0;
    
    while (size >= 1024 && unitIndex < units.length - 1) {
      size /= 1024;
      unitIndex++;
    }
    
    return `${size.toFixed(1)} ${units[unitIndex]}`;
  }

  formatDate(dateString: string): string {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString();
  }

  formatDuration(): string {
    if (!this.report?.generationTimeSeconds) return 'N/A';
    
    const seconds = this.report.generationTimeSeconds;
    if (seconds < 60) return `${seconds}s`;
    
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}m ${remainingSeconds}s`;
  }

  getProgressPercentage(): number {
    return this.report?.progressPercentage || 0;
  }

  getDownloadCount(): number {
    return this.report?.downloadCount || 0;
  }

  containsSensitiveData(): boolean {
    return this.report?.containsSensitiveData || false;
  }

  hasPortfolio(): boolean {
    return !!(this.report?.portfolioId && this.portfolio);
  }

  getTags(): string[] {
    return this.report?.tags || [];
  }

  getCreatedByText(): string {
    if (!this.report) return 'Unknown';
    return this.report.userFullName || this.report.userName || 'Unknown User';
  }

  getRelativeTime(dateString: string): string {
    if (!dateString) return 'Unknown';
    
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minutes ago`;
    if (diffHours < 24) return `${diffHours} hours ago`;
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    
    return date.toLocaleDateString();
  }
}