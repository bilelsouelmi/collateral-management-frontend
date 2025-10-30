// src/app/features/assets/assets-list/assets-list.component.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { Subject, debounceTime, distinctUntilChanged, takeUntil, filter } from 'rxjs';

import { AssetService } from '../../../core/services/asset.service';
import { PortfolioService } from '../../../core/services/portfolio.service';
import {
  CollateralAsset,
  AssetSearchCriteria,
  AssetType,
  AssetStatus,
  AssetSummary,
  AssetTypeLabels,
  AssetStatusLabels
} from '../../../core/models/asset';

@Component({
  selector: 'app-assets-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule],
  templateUrl: './assets-list.component.html',
  styleUrls: ['./assets-list.component.css']
})
export class AssetsListComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  
  // Data properties
  allAssets: CollateralAsset[] = [];
  filteredAssets: CollateralAsset[] = [];
  portfolios: any[] = [];
  summary: AssetSummary | null = null;
  loading = false;
  error: string | null = null;
  
  // Selection
  selectedAssets = new Set<number>();
  
  // View options
  viewMode: 'table' | 'grid' = 'table';
  
  // Sorting
  sortBy = 'lastModifiedAt';
  sortDirection: 'asc' | 'desc' = 'desc';
  
  // Filter form
  filterForm: FormGroup;
  
  // Dropdown options
  assetTypes = Object.values(AssetType);
  assetStatuses = Object.values(AssetStatus);
  currencies = ['USD', 'EUR', 'GBP', 'JPY', 'CHF', 'CAD', 'AUD'];
  
  // Modal state
  showDeleteModal = false;
  assetToDelete: CollateralAsset | null = null;
  
  // Bulk status update modal
  showBulkStatusModal = false;
  bulkStatusValue: string = '';

  constructor(
    private assetService: AssetService,
    private portfolioService: PortfolioService,
    private router: Router,
    private fb: FormBuilder
  ) {
    this.filterForm = this.createFilterForm();
  }

  ngOnInit(): void {
    this.initializeComponent();
    this.setupFilterSubscription();
    this.loadPortfolios();
    this.setupRouteSubscription();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private setupRouteSubscription(): void {
    this.router.events
      .pipe(
        filter(event => event instanceof NavigationEnd),
        takeUntil(this.destroy$)
      )
      .subscribe(() => {
        // Refresh assets when returning to this page
        this.loadAssets();
        this.loadSummary();
      });
  }

  private initializeComponent(): void {
    this.loadAssets();
    this.loadSummary();
  }

  private createFilterForm(): FormGroup {
    return this.fb.group({
      search: [''],
      type: [''],
      status: [''],
      currency: [''],
      minValue: [''],
      maxValue: [''],
      portfolioId: [''],
      isEligible: [false]
    });
  }

  private setupFilterSubscription(): void {
    this.filterForm.get('search')?.valueChanges
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        takeUntil(this.destroy$)
      )
      .subscribe(() => {
        this.applyFilters();
      });
  }

  loadAssets(): void {
    this.loading = true;
    this.error = null;
    
    this.assetService.getAllAssets()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (assets) => {
          console.log('Loaded assets:', assets);
          this.allAssets = assets;
          this.applyFilters();
          this.loading = false;
        },
        error: (error) => {
          this.error = 'Failed to load assets. Please try again.';
          this.loading = false;
          console.error('Error loading assets:', error);
        }
      });
  }

  loadSummary(): void {
    this.assetService.getAssetSummary()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (summary) => {
          this.summary = summary;
        },
        error: (error) => {
          console.error('Error loading summary:', error);
        }
      });
  }

  loadPortfolios(): void {
    this.portfolioService.getAllPortfolios()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          if (response.success && response.data) {
            this.portfolios = response.data;
          }
        },
        error: (error) => {
          console.error('Error loading portfolios:', error);
        }
      });
  }

  applyFilters(): void {
    const criteria = this.buildSearchCriteria();
    this.filteredAssets = this.assetService['filterAssets'](this.allAssets, criteria);
    console.log('Filtered assets:', this.filteredAssets);
  }

  clearFilters(): void {
    this.filterForm.reset();
    this.applyFilters();
  }

  hasActiveFilters(): boolean {
    const formValue = this.filterForm.value;
    return Object.values(formValue).some(value => value !== '' && value !== null && value !== false);
  }

  private buildSearchCriteria(): AssetSearchCriteria {
    const formValue = this.filterForm.value;
    const criteria: AssetSearchCriteria = {
      sortBy: this.sortBy,
      sortDirection: this.sortDirection
    };

    if (formValue.search) criteria.search = formValue.search;
    if (formValue.type) criteria.type = formValue.type;
    if (formValue.status) criteria.status = formValue.status;
    if (formValue.currency) criteria.currency = formValue.currency;
    if (formValue.minValue) criteria.minValue = parseFloat(formValue.minValue);
    if (formValue.maxValue) criteria.maxValue = parseFloat(formValue.maxValue);
    if (formValue.portfolioId) criteria.portfolioId = parseInt(formValue.portfolioId);
    if (formValue.isEligible) criteria.isEligible = true;

    return criteria;
  }

  // Sorting methods
  sort(column: string): void {
    if (this.sortBy === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortBy = column;
      this.sortDirection = 'asc';
    }
    this.applyFilters();
  }

  getSortClass(column: string): string {
    if (this.sortBy !== column) return '';
    return this.sortDirection === 'asc' ? 'sort-asc' : 'sort-desc';
  }

  // Selection methods
  toggleAssetSelection(assetId: number): void {
    if (this.selectedAssets.has(assetId)) {
      this.selectedAssets.delete(assetId);
    } else {
      this.selectedAssets.add(assetId);
    }
  }

  toggleSelectAll(): void {
    if (this.isAllSelected()) {
      this.selectedAssets.clear();
    } else {
      this.filteredAssets.forEach(asset => {
        if (asset.id) {
          this.selectedAssets.add(asset.id);
        }
      });
    }
  }

  isAllSelected(): boolean {
    return this.filteredAssets.length > 0 && this.filteredAssets.every(asset => 
      asset.id ? this.selectedAssets.has(asset.id) : false
    );
  }

  isSomeSelected(): boolean {
    return this.selectedAssets.size > 0 && !this.isAllSelected();
  }

  // Delete methods
  deleteAsset(asset: CollateralAsset): void {
    this.assetToDelete = asset;
    this.showDeleteModal = true;
  }

  confirmDelete(): void {
    if (this.assetToDelete?.id) {
      this.loading = true;
      
      this.assetService.deleteAsset(this.assetToDelete.id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.loading = false;
            this.loadAssets();
            this.loadSummary();
            this.closeDeleteModal();
            console.log('Asset deleted successfully');
          },
          error: (error) => {
            this.loading = false;
            console.error('Error deleting asset:', error);
            
            let errorMessage = 'Failed to delete asset. Please try again.';
            if (error.error && error.error.message) {
              errorMessage = error.error.message;
            } else if (error.message) {
              errorMessage = error.message;
            }
            
            this.error = errorMessage;
            this.closeDeleteModal();
          }
        });
    }
  }

  closeDeleteModal(): void {
    this.showDeleteModal = false;
    this.assetToDelete = null;
  }

  // Bulk operations
  bulkDelete(): void {
    if (this.selectedAssets.size === 0) return;
    
    const count = this.selectedAssets.size;
    if (!confirm(`Are you sure you want to delete ${count} asset(s)?`)) {
      return;
    }
    
    this.loading = true;
    const ids = Array.from(this.selectedAssets);
    let processed = 0;
    let failed = 0;
    const errors: string[] = [];
    
    ids.forEach(id => {
      this.assetService.deleteAsset(id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            processed++;
            if (processed + failed === ids.length) {
              this.handleBulkDeleteComplete(processed, failed, errors);
            }
          },
          error: (error) => {
            failed++;
            errors.push(`Asset ID ${id}: ${error.error?.message || 'Unknown error'}`);
            if (processed + failed === ids.length) {
              this.handleBulkDeleteComplete(processed, failed, errors);
            }
          }
        });
    });
  }

  private handleBulkDeleteComplete(processed: number, failed: number, errors: string[]): void {
    this.loading = false;
    this.selectedAssets.clear();
    this.loadAssets();
    this.loadSummary();
    
    if (failed > 0) {
      const message = `Deleted ${processed} asset(s). Failed to delete ${failed} asset(s).\n\nErrors:\n${errors.join('\n')}`;
      alert(message);
      console.error('Bulk delete errors:', errors);
    } else {
      console.log(`Successfully deleted ${processed} asset(s)`);
    }
  }

  bulkUpdateStatus(): void {
    if (this.selectedAssets.size === 0) return;
    
    this.bulkStatusValue = '';
    this.showBulkStatusModal = true;
  }

  closeBulkStatusModal(): void {
    this.showBulkStatusModal = false;
    this.bulkStatusValue = '';
  }

confirmBulkStatusUpdate(): void {
  if (!this.bulkStatusValue || this.selectedAssets.size === 0) {
    console.warn('Cannot update: bulkStatusValue or selectedAssets is empty');
    return;
  }
  
  console.log('Starting bulk status update...');
  console.log('Selected asset IDs:', Array.from(this.selectedAssets));
  console.log('New status:', this.bulkStatusValue);
  
  this.loading = true;
  const ids = Array.from(this.selectedAssets);
  let processed = 0;
  let failed = 0;
  const errors: string[] = [];
  
  ids.forEach(id => {
    const updateRequest = {
      status: this.bulkStatusValue as AssetStatus
    };
    
    console.log(`Updating asset ${id} with:`, updateRequest);
    
    this.assetService.updateAsset(id, updateRequest)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          console.log(`✅ Successfully updated asset ${id}:`, response);
          processed++;
          if (processed + failed === ids.length) {
            this.handleBulkStatusUpdateComplete(processed, failed, errors);
          }
        },
        error: (error) => {
          console.error(`❌ Failed to update asset ${id}:`, error);
          failed++;
          errors.push(`Asset ID ${id}: ${error.error?.message || error.message || 'Unknown error'}`);
          if (processed + failed === ids.length) {
            this.handleBulkStatusUpdateComplete(processed, failed, errors);
          }
        }
      });
  });
}

  private handleBulkStatusUpdateComplete(processed: number, failed: number, errors: string[]): void {
    this.loading = false;
    this.closeBulkStatusModal();
    this.selectedAssets.clear();
    this.loadAssets();
    this.loadSummary();
    
    if (failed > 0) {
      const message = `Updated ${processed} asset(s). Failed to update ${failed} asset(s).\n\nErrors:\n${errors.join('\n')}`;
      alert(message);
      console.error('Bulk status update errors:', errors);
    } else {
      console.log(`Successfully updated status for ${processed} asset(s)`);
    }
  }

  getSelectedAssetsList(): CollateralAsset[] {
    const ids = Array.from(this.selectedAssets);
    return this.filteredAssets.filter(asset => asset.id && ids.includes(asset.id));
  }

  bulkExport(): void {
    const ids = Array.from(this.selectedAssets);
    const selectedAssetsList = this.filteredAssets.filter(asset => asset.id && ids.includes(asset.id));
    this.exportAssetsToCSV(selectedAssetsList);
  }

  // Export method
  exportAssets(): void {
    this.exportAssetsToCSV(this.filteredAssets);
  }

  private exportAssetsToCSV(assets: CollateralAsset[]): void {
    const csvData = this.generateCSV(assets);
    const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `assets-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }

  private generateCSV(assets: CollateralAsset[]): string {
    const headers = ['Asset ID', 'Name', 'Type', 'Status', 'Market Value', 'Currency', 'Portfolio', 'Created At'];
    const rows = assets.map(asset => [
      asset.assetId,
      asset.name,
      this.getAssetTypeLabel(asset.type),
      this.getStatusLabel(asset.status),
      asset.marketValue.toString(),
      asset.currency || '',
      asset.portfolio?.name || '',
      asset.createdAt?.toISOString() || ''
    ]);
    
    return [headers, ...rows].map(row => row.map(field => `"${field}"`).join(',')).join('\n');
  }

  // Utility methods
  trackByAsset(index: number, asset: CollateralAsset): number {
    return asset.id || index;
  }

  getAssetTypeLabel(type: AssetType): string {
    return AssetTypeLabels[type] || type;
  }

  getStatusLabel(status: AssetStatus): string {
    return AssetStatusLabels[status] || status;
  }

  getActiveAssetsCount(): number {
    return this.summary?.statusDistribution?.[AssetStatus.ACTIVE] || 0;
  }

  /**
   * Navigate to dashboard
   */
  navigateToDashboard(): void {
    this.router.navigate(['/dashboard']);
  }

  /**
   * Navigate to portfolios list
   */
  navigateToPortfolios(): void {
    this.router.navigate(['/portfolios']);
  }

  /**
   * Navigate to specific portfolio
   */
  navigateToPortfolio(portfolioId: number): void {
    if (portfolioId) {
      this.router.navigate(['/portfolios', portfolioId]);
    }
  }

  /**
   * View asset in its portfolio context
   */
  viewAssetInPortfolio(asset: CollateralAsset): void {
    if (asset.portfolioId) {
      this.router.navigate(['/portfolios', asset.portfolioId], {
        queryParams: { highlightAsset: asset.id }
      });
    } else {
      // If no portfolio, just view the asset
      this.router.navigate(['/assets/view', asset.id]);
    }
  }
}