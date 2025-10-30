import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';

import { AssetService } from '../../../core/services/asset.service';
import {
  CollateralAsset,
  AssetTypeLabels,
  AssetStatusLabels
} from '../../../core/models/asset';

@Component({
  selector: 'app-asset-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './asset-detail.component.html',
  styleUrls: ['./asset-detail.component.css']
})
export class AssetDetailComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  
  asset: CollateralAsset | null = null;
  loading = false;
  error: string | null = null;
  assetId: number | null = null;
  
  showDeleteModal = false;
  showUpdateValueModal = false;
  showAssignPortfolioModal = false;
  
  newMarketValue: number = 0;

  constructor(
    private assetService: AssetService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.assetId = parseInt(id, 10);
      this.loadAsset();
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadAsset(): void {
    if (!this.assetId) return;
    
    this.loading = true;
    this.error = null;
    
    this.assetService.getAssetById(this.assetId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (asset) => {
          this.asset = asset;
          this.newMarketValue = asset.marketValue;
          this.loading = false;
        },
        error: (error) => {
          this.error = 'Failed to load asset details';
          this.loading = false;
          console.error('Error loading asset:', error);
        }
      });
  }

  deleteAsset(): void {
    this.showDeleteModal = true;
  }

  confirmDelete(): void {
    if (!this.asset?.id) return;
    
    this.assetService.deleteAsset(this.asset.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.router.navigate(['/assets']);
        },
        error: (error) => {
          this.error = 'Failed to delete asset';
          console.error('Error deleting asset:', error);
          this.closeDeleteModal();
        }
      });
  }

  closeDeleteModal(): void {
    this.showDeleteModal = false;
  }

  updateValue(): void {
    this.showUpdateValueModal = true;
  }

  confirmUpdateValue(): void {
    if (!this.asset?.id || !this.newMarketValue) return;
    
    this.assetService.updateAssetValue(this.asset.id, this.newMarketValue)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (updatedAsset) => {
          this.asset = updatedAsset;
          this.closeUpdateValueModal();
        },
        error: (error) => {
          this.error = 'Failed to update asset value';
          console.error('Error updating value:', error);
        }
      });
  }

  closeUpdateValueModal(): void {
    this.showUpdateValueModal = false;
    this.newMarketValue = this.asset?.marketValue || 0;
  }

  unassignPortfolio(): void {
    if (!this.asset?.id) return;
    
    this.assetService.updateAsset(this.asset.id, { portfolioId: undefined })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.loadAsset();
        },
        error: (error) => {
          this.error = 'Failed to unassign portfolio';
          console.error('Error unassigning portfolio:', error);
        }
      });
  }

  changeStatus(): void {
    if (this.asset?.id) {
      this.router.navigate(['/assets/edit', this.asset.id]);
    }
  }

  getAssetTypeLabel(type: string): string {
    return AssetTypeLabels[type as keyof typeof AssetTypeLabels] || type;
  }

  getStatusLabel(status: string): string {
    return AssetStatusLabels[status as keyof typeof AssetStatusLabels] || status;
  }

  getHaircutAmount(): number {
    if (!this.asset || !this.asset.haircut) return 0;
    return this.asset.marketValue * this.asset.haircut;
  }
}