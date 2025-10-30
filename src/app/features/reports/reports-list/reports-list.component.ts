// src/app/features/reports/reports-list/reports-list.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ReportService } from '../../../core/services/report.service';
import { Report, ReportType, ReportTypeLabels, ReportSearchRequest } from '../../../core/models/report';

@Component({
  selector: 'app-reports-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './reports-list.component.html',
  styleUrls: ['./reports-list.component.css']
})
export class ReportsListComponent implements OnInit {
  reports: Report[] = [];
  filteredReports: Report[] = [];
  loading = false;
  error: string | null = null;
  
  // Filter properties
  searchTerm = '';
  selectedType: ReportType | '' = '';
  selectedStatus = '';
  
  // Available options
  reportTypes = Object.values(ReportType);
  ReportTypeLabels = ReportTypeLabels;
  statusOptions = ['GENERATED', 'PENDING', 'FAILED', 'IN_PROGRESS'];
  
  // Selected reports for bulk operations
  selectedReports: Set<number> = new Set();
  selectAll = false;

  constructor(
    public reportService: ReportService, // Made public for template access
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadReports();
  }

  loadReports(): void {
    this.loading = true;
    this.error = null;

    const searchRequest: ReportSearchRequest = {
      page: 0,
      size: 100,
      sortBy: 'createdAt',
      sortDirection: 'DESC'
    };

    this.reportService.searchReports(searchRequest).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.reports = response.data;
          this.applyFilters();
        }
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load reports';
        console.error('Error loading reports:', err);
        this.loading = false;
      }
    });
  }

  applyFilters(): void {
    this.filteredReports = this.reports.filter(report => {
      // Search term filter
      if (this.searchTerm) {
        const searchLower = this.searchTerm.toLowerCase();
        const matchesSearch = 
          report.name.toLowerCase().includes(searchLower) ||
          report.description?.toLowerCase().includes(searchLower) ||
          report.typeName.toLowerCase().includes(searchLower);
        if (!matchesSearch) return false;
      }

      // Type filter
      if (this.selectedType && report.type !== this.selectedType) {
        return false;
      }

      // Status filter
      if (this.selectedStatus && report.status !== this.selectedStatus) {
        return false;
      }

      return true;
    });
  }

  onSearchChange(): void {
    this.applyFilters();
  }

  onTypeChange(): void {
    this.applyFilters();
  }

  onStatusChange(): void {
    this.applyFilters();
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedType = '';
    this.selectedStatus = '';
    this.applyFilters();
  }

  generateReport(): void {
    this.router.navigate(['/reports/generate']);
  }

  viewStatistics(): void {
    this.router.navigate(['/reports/statistics']);
  }

  viewReport(reportId: number): void {
    this.router.navigate(['/reports', reportId]);
  }

  downloadReport(report: Report): void {
    if (!this.isReportDownloadable(report)) {
      this.error = 'Report is not ready for download';
      return;
    }

    this.reportService.downloadReport(report.id).subscribe({
      next: (blob) => {
        this.downloadBlob(blob, report.fileName || `report_${report.id}.pdf`);
      },
      error: (err) => {
        this.error = 'Failed to download report';
        console.error('Error downloading report:', err);
      }
    });
  }

  deleteReport(report: Report): void {
    if (confirm(`Are you sure you want to delete "${report.name}"?`)) {
      this.reportService.deleteReport(report.id).subscribe({
        next: (response) => {
          if (response.success) {
            this.loadReports();
          }
        },
        error: (err) => {
          this.error = err.error?.message || 'Failed to delete report';
          console.error('Error deleting report:', err);
        }
      });
    }
  }

  // Bulk operations
  toggleReportSelection(reportId: number): void {
    if (this.selectedReports.has(reportId)) {
      this.selectedReports.delete(reportId);
    } else {
      this.selectedReports.add(reportId);
    }
    this.updateSelectAllState();
  }

  toggleSelectAll(): void {
    if (this.selectAll) {
      this.selectedReports.clear();
    } else {
      this.filteredReports.forEach(report => this.selectedReports.add(report.id));
    }
    this.selectAll = !this.selectAll;
  }

  updateSelectAllState(): void {
    this.selectAll = this.filteredReports.length > 0 && 
      this.filteredReports.every(report => this.selectedReports.has(report.id));
  }

  downloadSelectedReports(): void {
    const selectedReportsList = this.filteredReports.filter(report => 
      this.selectedReports.has(report.id) && this.isReportDownloadable(report)
    );

    if (selectedReportsList.length === 0) {
      this.error = 'No downloadable reports selected';
      return;
    }

    selectedReportsList.forEach((report, index) => {
      setTimeout(() => {
        this.downloadReport(report);
      }, index * 500);
    });
  }

  deleteSelectedReports(): void {
    const selectedCount = this.selectedReports.size;
    if (selectedCount === 0) return;

    if (confirm(`Are you sure you want to delete ${selectedCount} selected reports?`)) {
      const deletePromises = Array.from(this.selectedReports).map(reportId =>
        this.reportService.deleteReport(reportId).toPromise()
      );

      Promise.all(deletePromises)
        .then(() => {
          this.selectedReports.clear();
          this.loadReports();
        })
        .catch((err) => {
          this.error = 'Failed to delete some reports';
          console.error('Error deleting reports:', err);
        });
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

  getStatusClass(status: string): string {
    switch (status?.toUpperCase()) {
      case 'GENERATED': return 'status-generated';
      case 'PENDING': return 'status-pending';
      case 'FAILED': return 'status-failed';
      case 'IN_PROGRESS': return 'status-in-progress';
      default: return 'status-default';
    }
  }

  getTypeClass(type: ReportType): string {
    if (type.includes('RISK')) return 'type-risk';
    if (type.includes('COMPLIANCE') || type.includes('REGULATORY')) return 'type-compliance';
    if (type.includes('PORTFOLIO') || type.includes('PERFORMANCE')) return 'type-portfolio';
    return 'type-default';
  }

  formatDate(dateString: string): string {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  }

  isReportSelected(reportId: number): boolean {
    return this.selectedReports.has(reportId);
  }

  getSelectedCount(): number {
    return this.selectedReports.size;
  }

  getTotalReports(): number {
    return this.reports.length;
  }

  getGeneratedReports(): number {
    return this.reports.filter(r => r.status === 'GENERATED').length;
  }

  getPendingReports(): number {
    return this.reports.filter(r => r.status === 'PENDING').length;
  }

  getRecentReports(): number {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return this.reports.filter(r => new Date(r.createdAt) > weekAgo).length;
  }

  // Utility methods for template access
  isReportDownloadable(report: Report): boolean {
    return this.reportService.isReportDownloadable(report);
  }

  getReportTypeIcon(type: ReportType): string {
    return this.reportService.getReportTypeIcon(type);
  }

  formatFileSize(bytes: number): string {
    return this.reportService.formatFileSize(bytes);
  }
}