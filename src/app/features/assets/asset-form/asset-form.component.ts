// src/app/features/assets/asset-form/asset-form.component.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { AssetService } from '../../../core/services/asset.service';
import { PortfolioService } from '../../../core/services/portfolio.service';
import {
  CollateralAsset,
  CreateAssetRequest,
  UpdateAssetRequest,
  AssetType,
  AssetStatus,
  AssetTypeLabels,
  AssetStatusLabels
} from '../../../core/models/asset';

@Component({
  selector: 'app-asset-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './asset-form.component.html',
  styleUrls: ['./asset-form.component.css']
})
export class AssetFormComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  
  assetForm: FormGroup;
  portfolios: any[] = [];
  loading = false;
  error: string | null = null;
  isEditMode = false;
  assetId: number | null = null;
  
  // Dropdown options
  assetTypes = Object.values(AssetType);
  assetStatuses = Object.values(AssetStatus);
  currencies = ['USD', 'EUR', 'GBP', 'JPY', 'CHF', 'CAD', 'AUD'];

  constructor(
    private fb: FormBuilder,
    private assetService: AssetService,
    private portfolioService: PortfolioService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.assetForm = this.createForm();
  }

  ngOnInit(): void {
    this.checkEditMode();
    this.loadPortfolios();
    
    if (this.isEditMode && this.assetId) {
      this.loadAsset(this.assetId);
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private createForm(): FormGroup {
    return this.fb.group({
      assetId: ['', [Validators.maxLength(100)]], // ✅ OPTIONNEL
      name: ['', [Validators.required, Validators.maxLength(200)]],
      type: ['', Validators.required],
      status: [AssetStatus.ACTIVE],
      marketValue: ['', [Validators.required, Validators.min(0)]],
      currency: ['', Validators.required],
      haircut: [0, [Validators.min(0), Validators.max(100)]],
      dueDate: [''],
      isEligible: [true],
      portfolioId: ['', Validators.required] // ✅ REQUIS
    });
  }

  private checkEditMode(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.assetId = parseInt(id, 10);
      // In edit mode, assetId should not be editable
      this.assetForm.get('assetId')?.disable();
    }
  }

  private loadAsset(id: number): void {
    this.loading = true;
    this.assetService.getAssetById(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (asset) => {
          this.populateForm(asset);
          this.loading = false;
        },
        error: (error) => {
          this.error = 'Failed to load asset details';
          this.loading = false;
          console.error('Error loading asset:', error);
        }
      });
  }

  private populateForm(asset: CollateralAsset): void {
    // Convert haircut from decimal to percentage for display
    const haircutPercentage = asset.haircut ? asset.haircut * 100 : 0;
    
    this.assetForm.patchValue({
      assetId: asset.assetId,
      name: asset.name,
      type: asset.type,
      status: asset.status,
      marketValue: asset.marketValue,
      currency: asset.currency,
      haircut: haircutPercentage,
      dueDate: asset.dueDate ? this.formatDateForInput(new Date(asset.dueDate)) : '',
      isEligible: asset.isEligible ?? true,
      portfolioId: asset.portfolio?.id || ''
    });
  }

  private formatDateForInput(date: Date): string {
    return date.toISOString().split('T')[0];
  }

  private loadPortfolios(): void {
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

  onSubmit(): void {
    if (this.assetForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    this.loading = true;
    this.error = null;

    if (this.isEditMode && this.assetId) {
      this.updateAsset();
    } else {
      this.createAsset();
    }
  }

  private createAsset(): void {
    const formValue = this.assetForm.getRawValue();
    
    const request: CreateAssetRequest = {
      assetId: formValue.assetId || undefined, // ✅ Envoyé vide si pas rempli
      name: formValue.name,
      type: formValue.type,
      marketValue: parseFloat(formValue.marketValue),
      currency: formValue.currency,
      haircut: formValue.haircut ? parseFloat(formValue.haircut) / 100 : undefined,
      dueDate: formValue.dueDate ? formValue.dueDate + 'T00:00:00' : undefined,
      isEligible: formValue.isEligible,
      portfolioId: formValue.portfolioId ? parseInt(formValue.portfolioId) : undefined
    };

    console.log('Creating asset:', request);

    this.assetService.createAsset(request)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (asset) => {
          console.log('Asset created successfully:', asset);
          this.loading = false;
          this.router.navigate(['/assets']);
        },
        error: (error: HttpErrorResponse) => {
          this.loading = false;
          this.error = this.getErrorMessage(error);
          console.error('Error creating asset:', error);
          console.error('Error body:', error.error);
        }
      });
  }

  private updateAsset(): void {
    const formValue = this.assetForm.getRawValue();
    
    const request: UpdateAssetRequest = {
      name: formValue.name,
      type: formValue.type,
      marketValue: parseFloat(formValue.marketValue),
      currency: formValue.currency,
      haircut: formValue.haircut ? parseFloat(formValue.haircut) / 100 : undefined,
      dueDate: formValue.dueDate ? formValue.dueDate + 'T00:00:00' : undefined,
      isEligible: formValue.isEligible,
      status: formValue.status,
      portfolioId: formValue.portfolioId ? parseInt(formValue.portfolioId) : undefined
    };

    console.log('Update Request JSON:', JSON.stringify(request, null, 2));

    this.assetService.updateAsset(this.assetId!, request)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (asset) => {
          this.loading = false;
          this.router.navigate(['/assets']);
        },
        error: (error: HttpErrorResponse) => {
          this.loading = false;
          this.error = this.getErrorMessage(error);
          console.error('Error updating asset:', error);
          console.error('Error body:', error.error);
        }
      });
  }

  private getErrorMessage(error: any): string {
    if (error.error && typeof error.error === 'string') {
      return error.error;
    }
    if (error.message) {
      return error.message;
    }
    return 'An unexpected error occurred. Please try again.';
  }

  private markFormGroupTouched(): void {
    Object.keys(this.assetForm.controls).forEach(key => {
      const control = this.assetForm.get(key);
      control?.markAsTouched();
    });
  }

  // Helper methods for template
  isFieldInvalid(fieldName: string): boolean {
    const field = this.assetForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getAssetTypeLabel(type: AssetType): string {
    return AssetTypeLabels[type] || type;
  }

  getStatusLabel(status: AssetStatus): string {
    return AssetStatusLabels[status] || status;
  }

  // Calculated value helpers
  getMarketValue(): number {
    return parseFloat(this.assetForm.get('marketValue')?.value) || 0;
  }

  getCurrency(): string {
    return this.assetForm.get('currency')?.value || 'USD';
  }

  getHaircut(): number {
    return parseFloat(this.assetForm.get('haircut')?.value) || 0;
  }

  getHaircutAmount(): number {
    return this.getMarketValue() * (this.getHaircut() / 100);
  }

  getAdjustedValue(): number {
    return this.getMarketValue() - this.getHaircutAmount();
  }
}