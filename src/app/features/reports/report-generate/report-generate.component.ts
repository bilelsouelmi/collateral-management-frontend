// src/app/features/reports/report-generate/report-generate.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ReportService } from '../../../core/services/report.service';
import { PortfolioService } from '../../../core/services/portfolio.service';
import { ReportType, ReportTypeLabels, CreateReportRequest } from '../../../core/models/report';
import { Portfolio } from '../../../core/models/portfolio';

@Component({
  selector: 'app-report-generate',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './report-generate.component.html',
  styleUrls: ['./report-generate.component.css']
})
export class ReportGenerateComponent implements OnInit {
  reportForm: FormGroup;
  portfolios: Portfolio[] = [];
  loading = false;
  generating = false;
  error: string | null = null;

  // Available options
  reportTypes = Object.values(ReportType);
  ReportTypeLabels = ReportTypeLabels;
  formatOptions = ['PDF', 'EXCEL', 'CSV'];
  
  // Quick action reports
  quickActions = [
    {
      type: ReportType.PORTFOLIO_SUMMARY,
      icon: 'icon-pie-chart',
      title: 'Portfolio Summary',
      description: 'Complete overview of portfolio performance and holdings',
      requiresPortfolio: true,
      color: 'primary'
    },
    {
      type: ReportType.RISK_ANALYSIS,
      icon: 'icon-trending-down',
      title: 'Risk Analysis',
      description: 'Detailed risk metrics and exposure analysis',
      requiresPortfolio: true,
      color: 'warning'
    },
    {
      type: ReportType.MARGIN_REPORT,
      icon: 'icon-dollar-sign',
      title: 'Margin Report',
      description: 'Current margin requirements and utilization',
      requiresPortfolio: true,
      color: 'accent'
    },
    {
      type: ReportType.COMPLIANCE_REPORT,
      icon: 'icon-shield',
      title: 'Compliance Report',
      description: 'Regulatory compliance status and violations',
      requiresPortfolio: false,
      color: 'success'
    }
  ];

  constructor(
    private fb: FormBuilder,
    private reportService: ReportService,
    private portfolioService: PortfolioService,
    private router: Router
  ) {
    this.reportForm = this.createForm();
  }

  ngOnInit(): void {
    this.loadPortfolios();
    this.setupFormListeners();
  }

  private createForm(): FormGroup {
    return this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      description: [''],
      type: ['', Validators.required],
      portfolioId: [''],
      format: ['PDF', Validators.required],
      scheduleDate: [''],
      parameters: this.fb.group({
        includeCharts: [true],
        includeDetailedBreakdown: [true],
        includeBenchmarks: [false],
        dateRange: ['30'],
        currency: ['USD']
      })
    });
  }

  private setupFormListeners(): void {
    // Auto-generate report name when type changes
    this.reportForm.get('type')?.valueChanges.subscribe(type => {
      if (type && !this.reportForm.get('name')?.value) {
        const typeName = this.ReportTypeLabels[type as ReportType];
        const timestamp = new Date().toLocaleDateString();
        this.reportForm.patchValue({
          name: `${typeName} - ${timestamp}`
        });
      }
    });

    // Reset portfolio selection if type doesn't require it
    this.reportForm.get('type')?.valueChanges.subscribe(type => {
      const requiresPortfolio = this.doesTypeRequirePortfolio(type);
      if (!requiresPortfolio) {
        this.reportForm.patchValue({ portfolioId: '' });
      }
    });
  }

  private loadPortfolios(): void {
    this.loading = true;
    this.portfolioService.getUserPortfolios().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.portfolios = response.data;
        }
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load portfolios';
        console.error('Error loading portfolios:', err);
        this.loading = false;
      }
    });
  }

  onQuickAction(quickAction: any): void {
    // Set form values for quick action
    this.reportForm.patchValue({
      type: quickAction.type,
      name: `${quickAction.title} - ${new Date().toLocaleDateString()}`,
      description: quickAction.description
    });

    // If requires portfolio and only one portfolio, auto-select it
    if (quickAction.requiresPortfolio && this.portfolios.length === 1) {
      this.reportForm.patchValue({
        portfolioId: this.portfolios[0].id
      });
    }

    // Scroll to form
    setTimeout(() => {
      document.querySelector('.form-section')?.scrollIntoView({ 
        behavior: 'smooth' 
      });
    }, 100);
  }

  onSubmit(): void {
    if (this.reportForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    const formValue = this.reportForm.value;
    const selectedType = formValue.type as ReportType;

    // Validate portfolio requirement
    if (this.doesTypeRequirePortfolio(selectedType) && !formValue.portfolioId) {
      this.error = 'This report type requires a portfolio selection';
      return;
    }

    const request: CreateReportRequest = {
      name: formValue.name,
      description: formValue.description,
      type: selectedType,
      portfolioId: formValue.portfolioId || undefined,
      format: formValue.format,
      scheduleDate: formValue.scheduleDate || undefined,
      parameters: formValue.parameters
    };

    this.generateReport(request);
  }

  private generateReport(request: CreateReportRequest): void {
    this.generating = true;
    this.error = null;

    this.reportService.generateReport(request).subscribe({
      next: (response) => {
        this.generating = false;
        if (response.success) {
          this.router.navigate(['/reports'], {
            queryParams: { generated: 'true', id: response.data?.id }
          });
        } else {
          this.error = response.message || 'Failed to generate report';
        }
      },
      error: (err) => {
        this.generating = false;
        this.error = err.error?.message || 'Error generating report';
        console.error('Error generating report:', err);
      }
    });
  }

  // Quick generate methods for portfolio-specific reports
  generatePortfolioSummary(portfolioId: number): void {
    this.generating = true;
    this.reportService.generatePortfolioSummaryReport(portfolioId).subscribe({
      next: (response) => {
        this.generating = false;
        if (response.success) {
          this.router.navigate(['/reports']);
        } else {
          this.error = response.message || 'Failed to generate report';
        }
      },
      error: (err) => {
        this.generating = false;
        this.error = 'Error generating portfolio summary';
      }
    });
  }

  generateRiskAnalysis(portfolioId: number): void {
    this.generating = true;
    this.reportService.generateRiskAnalysisReport(portfolioId).subscribe({
      next: (response) => {
        this.generating = false;
        if (response.success) {
          this.router.navigate(['/reports']);
        } else {
          this.error = response.message || 'Failed to generate report';
        }
      },
      error: (err) => {
        this.generating = false;
        this.error = 'Error generating risk analysis';
      }
    });
  }

  generateMarginReport(portfolioId: number): void {
    this.generating = true;
    this.reportService.generateMarginReport(portfolioId).subscribe({
      next: (response) => {
        this.generating = false;
        if (response.success) {
          this.router.navigate(['/reports']);
        } else {
          this.error = response.message || 'Failed to generate report';
        }
      },
      error: (err) => {
        this.generating = false;
        this.error = 'Error generating margin report';
      }
    });
  }

  generateComplianceReport(): void {
    this.generating = true;
    this.reportService.generateComplianceReport().subscribe({
      next: (response) => {
        this.generating = false;
        if (response.success) {
          this.router.navigate(['/reports']);
        } else {
          this.error = response.message || 'Failed to generate report';
        }
      },
      error: (err) => {
        this.generating = false;
        this.error = 'Error generating compliance report';
      }
    });
  }

  onCancel(): void {
    this.router.navigate(['/reports']);
  }

  resetForm(): void {
    this.reportForm.reset();
    this.reportForm.patchValue({
      format: 'PDF',
      parameters: {
        includeCharts: true,
        includeDetailedBreakdown: true,
        includeBenchmarks: false,
        dateRange: '30',
        currency: 'USD'
      }
    });
    this.error = null;
  }

  private markFormGroupTouched(): void {
    Object.keys(this.reportForm.controls).forEach(key => {
      const control = this.reportForm.get(key);
      control?.markAsTouched();
      
      if (control && typeof control.value === 'object' && control.value !== null) {
        this.markFormGroupTouched();
      }
    });
  }

  doesTypeRequirePortfolio(type: ReportType): boolean {
    const portfolioRequiredTypes = [
      ReportType.PORTFOLIO_SUMMARY,
      ReportType.RISK_ANALYSIS,
      ReportType.MARGIN_REPORT,
      ReportType.VALUATION_REPORT,
      ReportType.EXPOSURE_REPORT,
      ReportType.PERFORMANCE_REPORT,
      ReportType.STRESS_TEST_REPORT
    ];
    return portfolioRequiredTypes.includes(type);
  }

  getFieldError(fieldName: string): string | null {
    const field = this.reportForm.get(fieldName);
    if (field && field.touched && field.errors) {
      if (field.errors['required']) return `${fieldName} is required`;
      if (field.errors['minlength']) return `${fieldName} must be at least ${field.errors['minlength'].requiredLength} characters`;
    }
    return null;
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.reportForm.get(fieldName);
    return !!(field && field.touched && field.errors);
  }

  getSelectedPortfolioName(): string {
    const portfolioId = this.reportForm.get('portfolioId')?.value;
    if (!portfolioId) return '';
    
    const portfolio = this.portfolios.find(p => p.id === Number(portfolioId));
    return portfolio ? portfolio.name : '';
  }

  getQuickActionClass(color: string): string {
    const colorMap: { [key: string]: string } = {
      'primary': 'quick-action-primary',
      'accent': 'quick-action-accent',
      'warning': 'quick-action-warning',
      'success': 'quick-action-success'
    };
    return colorMap[color] || 'quick-action-primary';
  }
}