// File: src/app/features/margin-calls/margin-call-list/margin-call-list.component.ts
// Main component for displaying and managing margin calls - Fixed initialization

import { Component, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { RouterModule } from '@angular/router';
import { Subject, takeUntil, Observable } from 'rxjs';

import { MarginCallService } from '../../../core/services/margin-call.service';
import { MarginCall, MarginCallStatus } from '../../../core/models/margin-call';

@Component({
  selector: 'app-margin-call-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatCardModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatTooltipModule,
    MatDatepickerModule,
    MatNativeDateModule,
    RouterModule
  ],
  templateUrl: './margin-call-list.component.html',
  styleUrls: ['./margin-call-list.component.css']
})
export class MarginCallListComponent implements OnInit, OnDestroy {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  dataSource = new MatTableDataSource<MarginCall>();
  displayedColumns: string[] = [
    'portfolioName',
    'shortfall',
    'requiredMargin',
    'currentMargin',
    'dueDate',
    'status',
    'urgency',
    'actions'
  ];

  filterForm: FormGroup;
  marginCallStatuses = Object.values(MarginCallStatus);
  urgencyLevels = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

  // Initialize these as observables after service injection
  loading$!: Observable<boolean>;
  error$!: Observable<string | null>;

  private destroy$ = new Subject<void>();

  // Stats for summary cards
  totalMarginCalls = 0;
  activeMarginCalls = 0;
  overdueMarginCalls = 0;
  totalShortfall = 0;

  constructor(
    private marginCallService: MarginCallService,
    private fb: FormBuilder,
    private snackBar: MatSnackBar
  ) {
    this.filterForm = this.createFilterForm();
    
    // Initialize observables after service injection
    this.loading$ = this.marginCallService.loading$;
    this.error$ = this.marginCallService.error$;
  }

  ngOnInit(): void {
    this.loadMarginCalls();
    this.setupFormSubscriptions();
    this.setupDataSourceConfig();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ==================== DATA LOADING ====================

  loadMarginCalls(): void {
    this.marginCallService.getActiveMarginCalls()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (marginCalls) => {
          this.dataSource.data = marginCalls;
          this.calculateStats(marginCalls);
          this.applyFilters();
        },
        error: (error) => {
          this.showError('Failed to load margin calls: ' + error.message);
        }
      });
  }

  refreshData(): void {
    this.marginCallService.clearError();
    this.loadMarginCalls();
  }

  // ==================== FILTERING ====================

  private createFilterForm(): FormGroup {
    return this.fb.group({
      search: [''],
      status: [[]],
      urgencyLevel: [[]],
      dueDateFrom: [null],
      dueDateTo: [null],
      shortfallMin: [null],
      shortfallMax: [null]
    });
  }

  private setupFormSubscriptions(): void {
    this.filterForm.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.applyFilters();
      });
  }

  applyFilters(): void {
    const filterValue = this.filterForm.value;
    
    this.dataSource.filterPredicate = (data: MarginCall, filter: string) => {
      const filterObj = JSON.parse(filter);
      
      // Search filter
      if (filterObj.search) {
        const searchTerm = filterObj.search.toLowerCase();
        const searchableText = [
          data.portfolio.name,
          data.status,
          data.shortfall.toString()
        ].join(' ').toLowerCase();
        
        if (!searchableText.includes(searchTerm)) {
          return false;
        }
      }

      // Status filter
      if (filterObj.status && filterObj.status.length > 0) {
        if (!filterObj.status.includes(data.status)) {
          return false;
        }
      }

      // Urgency filter
      if (filterObj.urgencyLevel && filterObj.urgencyLevel.length > 0) {
        const urgency = this.marginCallService.getUrgencyLevel(data);
        if (!filterObj.urgencyLevel.includes(urgency)) {
          return false;
        }
      }

      // Date range filter
      if (filterObj.dueDateFrom && new Date(data.dueDate) < new Date(filterObj.dueDateFrom)) {
        return false;
      }
      if (filterObj.dueDateTo && new Date(data.dueDate) > new Date(filterObj.dueDateTo)) {
        return false;
      }

      // Shortfall range filter
      if (filterObj.shortfallMin && data.shortfall < filterObj.shortfallMin) {
        return false;
      }
      if (filterObj.shortfallMax && data.shortfall > filterObj.shortfallMax) {
        return false;
      }

      return true;
    };

    this.dataSource.filter = JSON.stringify(filterValue);
  }

  clearFilters(): void {
    this.filterForm.reset();
    this.dataSource.filter = '';
  }

  // ==================== ACTIONS ====================

  acknowledgeMarginCall(marginCall: MarginCall): void {
    if (marginCall.status !== MarginCallStatus.PENDING) {
      this.showError('Only pending margin calls can be acknowledged');
      return;
    }

    this.marginCallService.acknowledgeMarginCall(marginCall.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (updatedMarginCall) => {
          this.showSuccess('Margin call acknowledged successfully');
          this.updateMarginCallInTable(updatedMarginCall);
        },
        error: (error) => {
          this.showError('Failed to acknowledge margin call: ' + error.message);
        }
      });
  }

  resolveMarginCall(marginCall: MarginCall): void {
    if (marginCall.status === MarginCallStatus.RESOLVED) {
      this.showError('Margin call is already resolved');
      return;
    }

    this.marginCallService.resolveMarginCall(marginCall.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (updatedMarginCall) => {
          this.showSuccess('Margin call resolved successfully');
          this.updateMarginCallInTable(updatedMarginCall);
        },
        error: (error) => {
          this.showError('Failed to resolve margin call: ' + error.message);
        }
      });
  }

  viewMarginCallDetails(marginCall: MarginCall): void {
    // Navigate to details page
    window.location.href = `/margin-calls/${marginCall.id}`;
  }

  // ==================== UI HELPERS ====================

  getStatusColor(status: string): string {
    return this.marginCallService.getStatusColor(status);
  }

  getUrgencyLevel(marginCall: MarginCall): string {
    return this.marginCallService.getUrgencyLevel(marginCall);
  }

  getUrgencyColor(urgencyLevel: string): string {
    return this.marginCallService.getUrgencyColor(urgencyLevel);
  }

  isOverdue(marginCall: MarginCall): boolean {
    return this.marginCallService.isOverdue(marginCall);
  }

  getDaysUntilDue(marginCall: MarginCall): number {
    return this.marginCallService.getDaysUntilDue(marginCall);
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString();
  }

  canAcknowledge(marginCall: MarginCall): boolean {
    return marginCall.status === MarginCallStatus.PENDING;
  }

  canResolve(marginCall: MarginCall): boolean {
    return marginCall.status !== MarginCallStatus.RESOLVED;
  }

  // ==================== PRIVATE METHODS ====================

  private setupDataSourceConfig(): void {
    // Use setTimeout to ensure view has been initialized
    setTimeout(() => {
      if (this.paginator) {
        this.dataSource.paginator = this.paginator;
      }
      if (this.sort) {
        this.dataSource.sort = this.sort;
      }
    });
  }

  private updateMarginCallInTable(updatedMarginCall: MarginCall): void {
    const data = this.dataSource.data;
    const index = data.findIndex(mc => mc.id === updatedMarginCall.id);
    
    if (index !== -1) {
      data[index] = updatedMarginCall;
      this.dataSource.data = [...data];
      this.calculateStats(data);
    }
  }

  private calculateStats(marginCalls: MarginCall[]): void {
    this.totalMarginCalls = marginCalls.length;
    this.activeMarginCalls = marginCalls.filter(mc => mc.status !== MarginCallStatus.RESOLVED).length;
    this.overdueMarginCalls = marginCalls.filter(mc => this.isOverdue(mc)).length;
    this.totalShortfall = marginCalls.reduce((sum, mc) => sum + mc.shortfall, 0);
  }

  private showSuccess(message: string): void {
    this.snackBar.open(message, 'Close', {
      duration: 5000,
      panelClass: ['success-snackbar']
    });
  }

  private showError(message: string): void {
    this.snackBar.open(message, 'Close', {
      duration: 7000,
      panelClass: ['error-snackbar']
    });
  }
}