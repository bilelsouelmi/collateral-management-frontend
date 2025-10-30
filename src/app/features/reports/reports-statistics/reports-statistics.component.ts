// src/app/features/reports/reports-statistics/reports-statistics.component.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Subject, takeUntil, interval } from 'rxjs';
import { ReportService } from '../../../core/services/report.service';
import { ReportStatistics } from '../../../core/models/report';

@Component({
  selector: 'app-reports-statistics',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './reports-statistics.component.html',
  styleUrls: ['./reports-statistics.component.css']
})
export class ReportsStatisticsComponent implements OnInit, OnDestroy {
  statistics: ReportStatistics | null = null;
  loading = false;
  error: string | null = null;

  private destroy$ = new Subject<void>();
  private refreshInterval = 30000; // 30 seconds

  // Chart data for simple visualizations
  reportsByTypeChartData: any[] = [];
  reportsByStatusChartData: any[] = [];
  generationTrendData: any[] = [];

  constructor(
    private reportService: ReportService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadStatistics();
    this.startAutoRefresh();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadStatistics(): void {
    this.loading = true;
    this.error = null;

    this.reportService.getReportStatistics()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          if (response.success && response.data) {
            this.statistics = response.data;
            this.prepareChartData();
          } else {
            this.error = response.message || 'Failed to load statistics';
          }
          this.loading = false;
        },
        error: (err) => {
          this.error = err.error?.message || 'Error loading statistics';
          this.loading = false;
          console.error('Error loading statistics:', err);
        }
      });
  }

  private startAutoRefresh(): void {
    interval(this.refreshInterval)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.loadStatistics();
      });
  }

  private prepareChartData(): void {
    if (!this.statistics) return;

    // Reports by Type Chart Data
    this.reportsByTypeChartData = Object.entries(this.statistics.reportsByType || {})
      .map(([type, count]) => ({
        name: this.formatReportTypeName(type),
        value: count,
        percentage: this.statistics ? (count / this.statistics.totalReports) * 100 : 0
      }))
      .sort((a, b) => b.value - a.value);

    // Reports by Status Chart Data
    this.reportsByStatusChartData = Object.entries(this.statistics.reportsByStatus || {})
      .map(([status, count]) => ({
        name: this.formatStatusName(status),
        value: count,
        percentage: this.statistics ? (count / this.statistics.totalReports) * 100 : 0
      }))
      .sort((a, b) => b.value - a.value);

    // Generation Trend Data
    this.generationTrendData = [
      { 
        name: 'Today', 
        value: this.statistics.reportsGeneratedToday,
        icon: 'icon-calendar'
      },
      { 
        name: 'This Week', 
        value: this.statistics.reportsGeneratedThisWeek,
        icon: 'icon-calendar'
      },
      { 
        name: 'This Month', 
        value: this.statistics.reportsGeneratedThisMonth,
        icon: 'icon-calendar'
      }
    ];
  }

  onRefresh(): void {
    this.loadStatistics();
  }

  goToReports(): void {
    this.router.navigate(['/reports']);
  }

  goToGenerate(): void {
    this.router.navigate(['/reports/generate']);
  }

  private formatReportTypeName(type: string): string {
    return type.replace(/_/g, ' ')
      .toLowerCase()
      .replace(/\b\w/g, l => l.toUpperCase());
  }

  private formatStatusName(status: string): string {
    return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
  }

  getSystemStatus(): string {
    if (!this.statistics) return 'Unknown';
    
    if (this.statistics.systemLoadPercentage <= 50) return 'Healthy';
    if (this.statistics.systemLoadPercentage <= 80) return 'Warning';
    return 'Critical';
  }

  getSystemStatusClass(): string {
    const status = this.getSystemStatus();
    switch (status) {
      case 'Healthy': return 'status-healthy';
      case 'Warning': return 'status-warning';
      case 'Critical': return 'status-critical';
      default: return 'status-unknown';
    }
  }

  getSystemStatusIcon(): string {
    const status = this.getSystemStatus();
    switch (status) {
      case 'Healthy': return 'icon-check-circle';
      case 'Warning': return 'icon-alert-triangle';
      case 'Critical': return 'icon-x-circle';
      default: return 'icon-help-circle';
    }
  }

  getSuccessRate(): number {
    if (!this.statistics || this.statistics.totalReports === 0) return 0;
    return (this.statistics.generatedReports / this.statistics.totalReports) * 100;
  }

  getFailureRate(): number {
    if (!this.statistics || this.statistics.totalReports === 0) return 0;
    return (this.statistics.failedReports / this.statistics.totalReports) * 100;
  }

  formatBytes(bytes: number): string {
    if (!bytes) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  formatStorageUsage(): string {
    if (!this.statistics) return 'Unknown';
    return this.formatBytes(this.statistics.storageUsageMB * 1024 * 1024);
  }

  formatPercentage(value: number): string {
    return `${value.toFixed(1)}%`;
  }

  formatDuration(minutes: number): string {
    if (!minutes) return 'N/A';
    
    if (minutes < 1) {
      return `${Math.round(minutes * 60)}s`;
    } else if (minutes < 60) {
      return `${minutes.toFixed(1)}m`;
    } else {
      const hours = Math.floor(minutes / 60);
      const remainingMinutes = Math.round(minutes % 60);
      return `${hours}h ${remainingMinutes}m`;
    }
  }

  formatNumber(value: number): string {
    if (value >= 1000000) {
      return (value / 1000000).toFixed(1) + 'M';
    } else if (value >= 1000) {
      return (value / 1000).toFixed(1) + 'K';
    }
    return value.toString();
  }

  getMostActiveUserDisplayName(): string {
    return this.statistics?.mostActiveUser || 'N/A';
  }

  getMostPopularReportType(): string {
    return this.statistics?.mostPopularReportType 
      ? this.formatReportTypeName(this.statistics.mostPopularReportType)
      : 'N/A';
  }

  getPeakGenerationHour(): string {
    if (!this.statistics?.peakGenerationHour) return 'N/A';
    
    const hour = parseInt(this.statistics.peakGenerationHour);
    if (isNaN(hour)) return this.statistics.peakGenerationHour;
    
    const period = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
    return `${displayHour}:00 ${period}`;
  }

  getGrowthTrendIcon(): string {
    if (!this.statistics) return 'icon-minus';
    
    if (this.statistics.growthRate > 0) return 'icon-trending-up';
    if (this.statistics.growthRate < 0) return 'icon-trending-down';
    return 'icon-minus';
  }

  getGrowthTrendClass(): string {
    if (!this.statistics) return 'trend-neutral';
    
    if (this.statistics.growthRate > 0) return 'trend-positive';
    if (this.statistics.growthRate < 0) return 'trend-negative';
    return 'trend-neutral';
  }

  getLastGeneratedText(): string {
    if (!this.statistics?.lastGeneratedAt) return 'Never';
    
    const lastGenerated = new Date(this.statistics.lastGeneratedAt);
    const now = new Date();
    const diffMs = now.getTime() - lastGenerated.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minutes ago`;
    if (diffHours < 24) return `${diffHours} hours ago`;
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    
    return lastGenerated.toLocaleDateString();
  }

  hasData(): boolean {
    return !!(this.statistics && this.statistics.totalReports > 0);
  }

  getChartMaxValue(): number {
    if (!this.statistics) return 100;
    return Math.max(
      ...this.reportsByTypeChartData.map(item => item.value),
      ...this.reportsByStatusChartData.map(item => item.value)
    );
  }
}