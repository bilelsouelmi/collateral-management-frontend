// src/app/core/services/asset.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import {
  CollateralAsset,
  CreateAssetRequest,
  UpdateAssetRequest,
  AssetSearchCriteria,
  AssetSummary,
  AssetAllocation,
  ApiResponse
} from '../models/asset';

@Injectable({
  providedIn: 'root'
})
export class AssetService {
  private readonly API_URL = `${environment.apiUrl}/assets`;
  
  // State management for real-time updates
  private assetsSubject = new BehaviorSubject<CollateralAsset[]>([]);
  public assets$ = this.assetsSubject.asObservable();
  
  private selectedAssetSubject = new BehaviorSubject<CollateralAsset | null>(null);
  public selectedAsset$ = this.selectedAssetSubject.asObservable();

  constructor(private http: HttpClient) {}

  // CRUD Operations - Adaptés pour ApiResponse<AssetResponse>
// In asset.service.ts
getAllAssets(): Observable<CollateralAsset[]> {
  return this.http.get<ApiResponse<CollateralAsset[]>>(`${this.API_URL}`)
    .pipe(
      tap(response => console.log('Raw API Response:', response)), // ← Add this
      map(response => this.extractData<CollateralAsset[]>(response)),
      map(assets => {
        console.log('Extracted assets:', assets); // ← Add this
        return this.enhanceAssets(assets);
      }),
      tap(assets => {
        console.log('Enhanced assets:', assets); // ← Add this
        this.assetsSubject.next(assets);
      })
    );
}
  getAssetById(id: number): Observable<CollateralAsset> {
    return this.http.get<ApiResponse<CollateralAsset>>(`${this.API_URL}/${id}`)
      .pipe(
        map(response => this.extractData<CollateralAsset>(response)),
        map(asset => this.enhanceAsset(asset)),
        tap(asset => this.selectedAssetSubject.next(asset))
      );
  }

  createAsset(request: CreateAssetRequest): Observable<CollateralAsset> {
    return this.http.post<ApiResponse<CollateralAsset>>(`${this.API_URL}`, request)
      .pipe(
        map(response => this.extractData<CollateralAsset>(response)),
        map(newAsset => this.enhanceAsset(newAsset)),
        tap(newAsset => {
          const currentAssets = this.assetsSubject.value;
          this.assetsSubject.next([newAsset, ...currentAssets]);
        })
      );
  }

  updateAsset(id: number, request: UpdateAssetRequest): Observable<CollateralAsset> {
    return this.http.put<ApiResponse<CollateralAsset>>(`${this.API_URL}/${id}`, request)
      .pipe(
        map(response => this.extractData<CollateralAsset>(response)),
        map(updatedAsset => this.enhanceAsset(updatedAsset)),
        tap(updatedAsset => {
          const currentAssets = this.assetsSubject.value;
          const index = currentAssets.findIndex(a => a.id === id);
          if (index !== -1) {
            currentAssets[index] = updatedAsset;
            this.assetsSubject.next([...currentAssets]);
          }
          this.selectedAssetSubject.next(updatedAsset);
        })
      );
  }

  deleteAsset(id: number): Observable<void> {
    return this.http.delete<ApiResponse<string>>(`${this.API_URL}/${id}`)
      .pipe(
        map(() => void 0),
        tap(() => {
          const currentAssets = this.assetsSubject.value;
          this.assetsSubject.next(currentAssets.filter(a => a.id !== id));
          if (this.selectedAssetSubject.value?.id === id) {
            this.selectedAssetSubject.next(null);
          }
        })
      );
  }

  // Portfolio assignment
  assignAssetToPortfolio(assetId: number, portfolioId: number): Observable<CollateralAsset> {
    return this.http.post<ApiResponse<CollateralAsset>>(`${this.API_URL}/${assetId}/assign/${portfolioId}`, {})
      .pipe(
        map(response => this.extractData<CollateralAsset>(response)),
        map(updatedAsset => this.enhanceAsset(updatedAsset)),
        tap(updatedAsset => {
          const currentAssets = this.assetsSubject.value;
          const index = currentAssets.findIndex(a => a.id === assetId);
          if (index !== -1) {
            currentAssets[index] = updatedAsset;
            this.assetsSubject.next([...currentAssets]);
          }
        })
      );
  }

  // Update asset value
  updateAssetValue(assetId: number, newValue: number): Observable<CollateralAsset> {
    const params = new HttpParams().set('newValue', newValue.toString());
    return this.http.put<ApiResponse<CollateralAsset>>(`${this.API_URL}/${assetId}/value`, null, { params })
      .pipe(
        map(response => this.extractData<CollateralAsset>(response)),
        map(updatedAsset => this.enhanceAsset(updatedAsset)),
        tap(updatedAsset => {
          const currentAssets = this.assetsSubject.value;
          const index = currentAssets.findIndex(a => a.id === assetId);
          if (index !== -1) {
            currentAssets[index] = updatedAsset;
            this.assetsSubject.next([...currentAssets]);
          }
        })
      );
  }

  // Specialized queries
  getUnassignedAssets(): Observable<CollateralAsset[]> {
    return this.http.get<ApiResponse<CollateralAsset[]>>(`${this.API_URL}/unassigned`)
      .pipe(
        map(response => this.extractData<CollateralAsset[]>(response)),
        map(assets => this.enhanceAssets(assets))
      );
  }

  getAssetsByPortfolio(portfolioId: number): Observable<CollateralAsset[]> {
    return this.http.get<ApiResponse<CollateralAsset[]>>(`${this.API_URL}/portfolio/${portfolioId}`)
      .pipe(
        map(response => this.extractData<CollateralAsset[]>(response)),
        map(assets => this.enhanceAssets(assets))
      );
  }

  getAssetsNearingMaturity(daysThreshold: number): Observable<CollateralAsset[]> {
    return this.http.get<ApiResponse<CollateralAsset[]>>(`${this.API_URL}/maturity/${daysThreshold}`)
      .pipe(
        map(response => this.extractData<CollateralAsset[]>(response)),
        map(assets => this.enhanceAssets(assets))
      );
  }

  findAssetByAssetId(assetId: string): Observable<CollateralAsset> {
    return this.http.get<ApiResponse<CollateralAsset>>(`${this.API_URL}/search/${assetId}`)
      .pipe(
        map(response => this.extractData<CollateralAsset>(response)),
        map(asset => this.enhanceAsset(asset))
      );
  }

  // Client-side filtering and searching
  searchAssets(criteria: AssetSearchCriteria): Observable<CollateralAsset[]> {
    return this.getAllAssets().pipe(
      map(assets => this.filterAssets(assets, criteria))
    );
  }

  // Analytics and summary data (computed client-side)
  getAssetSummary(): Observable<AssetSummary> {
    return this.getAllAssets().pipe(
      map(assets => this.computeAssetSummary(assets))
    );
  }

  getAssetAllocation(): Observable<AssetAllocation[]> {
    return this.getAllAssets().pipe(
      map(assets => this.computeAssetAllocation(assets))
    );
  }

  // Utility methods
  clearSelection(): void {
    this.selectedAssetSubject.next(null);
  }

  refreshAssets(): void {
    this.getAllAssets().subscribe();
  }

  // Private helper methods
  
  /**
   * Extrait les données de ApiResponse<T>
   * Gère les cas où data pourrait être null/undefined
   */
  private extractData<T>(response: ApiResponse<T>): T {
    if (!response.success) {
      throw new Error(response.error || 'An error occurred');
    }
    if (response.data === null || response.data === undefined) {
      throw new Error('No data returned from server');
    }
    return response.data;
  }

  /**
   * Enrichit un asset avec portfolio en objet complet
   * Car le backend envoie portfolioId et portfolioName séparément
   */
  private enhanceAsset(asset: CollateralAsset): CollateralAsset {
    const enhanced = {
      ...asset,
      createdAt: asset.createdAt ? new Date(asset.createdAt) : undefined,
      lastModifiedAt: asset.lastModifiedAt ? new Date(asset.lastModifiedAt) : undefined,
      dueDate: asset.dueDate ? new Date(asset.dueDate) : undefined
    };

    // Créer l'objet portfolio si portfolioId existe
    if (asset.portfolioId && asset.portfolioName) {
      enhanced.portfolio = {
        id: asset.portfolioId,
        name: asset.portfolioName,
        type: 'COLLATERAL' // Valeur par défaut, ajustez selon vos besoins
      };
    }

    return enhanced;
  }

  private enhanceAssets(assets: CollateralAsset[]): CollateralAsset[] {
    return assets.map(asset => this.enhanceAsset(asset));
  }

  /**
   * Filtre les assets côté client
   */
  filterAssets(assets: CollateralAsset[], criteria: AssetSearchCriteria): CollateralAsset[] {
    let filtered = [...assets];

    if (criteria.search) {
      const searchLower = criteria.search.toLowerCase();
      filtered = filtered.filter(asset => 
        asset.assetId.toLowerCase().includes(searchLower) ||
        asset.name.toLowerCase().includes(searchLower)
      );
    }

    if (criteria.assetId) {
      filtered = filtered.filter(asset => 
        asset.assetId.toLowerCase().includes(criteria.assetId!.toLowerCase())
      );
    }

    if (criteria.name) {
      filtered = filtered.filter(asset => 
        asset.name.toLowerCase().includes(criteria.name!.toLowerCase())
      );
    }

    if (criteria.type) {
      filtered = filtered.filter(asset => asset.type === criteria.type);
    }

    if (criteria.status) {
      filtered = filtered.filter(asset => asset.status === criteria.status);
    }

    if (criteria.currency) {
      filtered = filtered.filter(asset => asset.currency === criteria.currency);
    }

    if (criteria.minValue !== undefined) {
      filtered = filtered.filter(asset => asset.marketValue >= criteria.minValue!);
    }

    if (criteria.maxValue !== undefined) {
      filtered = filtered.filter(asset => asset.marketValue <= criteria.maxValue!);
    }

    if (criteria.portfolioId) {
      filtered = filtered.filter(asset => asset.portfolioId === criteria.portfolioId);
    }

    if (criteria.isEligible !== undefined) {
      filtered = filtered.filter(asset => asset.isEligible === criteria.isEligible);
    }

    if (criteria.dateFrom) {
      filtered = filtered.filter(asset => 
        asset.createdAt && asset.createdAt >= criteria.dateFrom!
      );
    }

    if (criteria.dateTo) {
      filtered = filtered.filter(asset => 
        asset.createdAt && asset.createdAt <= criteria.dateTo!
      );
    }

    // Sorting
    if (criteria.sortBy) {
      filtered.sort((a, b) => {
        const aValue = this.getFieldValue(a, criteria.sortBy!);
        const bValue = this.getFieldValue(b, criteria.sortBy!);
        
        let comparison = 0;
        if (aValue > bValue) comparison = 1;
        if (aValue < bValue) comparison = -1;
        
        return criteria.sortDirection === 'desc' ? -comparison : comparison;
      });
    }

    return filtered;
  }

  private getFieldValue(asset: CollateralAsset, field: string): any {
    switch (field) {
      case 'assetId': return asset.assetId;
      case 'name': return asset.name;
      case 'type': return asset.type;
      case 'status': return asset.status;
      case 'marketValue': return asset.marketValue;
      case 'currency': return asset.currency;
      case 'createdAt': return asset.createdAt;
      case 'lastModifiedAt': return asset.lastModifiedAt;
      case 'dueDate': return asset.dueDate;
      default: return '';
    }
  }

  private computeAssetSummary(assets: CollateralAsset[]): AssetSummary {
    const totalAssets = assets.length;
    const totalValue = assets.reduce((sum, asset) => sum + asset.marketValue, 0);
    const averageValue = totalAssets > 0 ? totalValue / totalAssets : 0;

    // Status distribution
    const statusDistribution: { [key: string]: number } = {};
    assets.forEach(asset => {
      statusDistribution[asset.status] = (statusDistribution[asset.status] || 0) + 1;
    });

    // Currency distribution
    const currencyDistribution: { [key: string]: number } = {};
    assets.forEach(asset => {
      if (asset.currency) {
        currencyDistribution[asset.currency] = (currencyDistribution[asset.currency] || 0) + asset.marketValue;
      }
    });

    // Top valued assets (top 5)
    const topValuedAssets = [...assets]
      .sort((a, b) => b.marketValue - a.marketValue)
      .slice(0, 5);

    // Recently added assets (last 5)
    const recentlyAddedAssets = [...assets]
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0))
      .slice(0, 5);

    // Eligible assets
    const eligibleAssets = assets.filter(asset => asset.isEligible);
    const eligibleAssetsCount = eligibleAssets.length;
    const eligibleAssetsValue = eligibleAssets.reduce((sum, asset) => sum + asset.marketValue, 0);

    // Near maturity assets
    const nearMaturityAssets = assets.filter(asset => asset.nearMaturity);
    const nearMaturityCount = nearMaturityAssets.length;
    const nearMaturityValue = nearMaturityAssets.reduce((sum, asset) => sum + asset.marketValue, 0);

    return {
      totalAssets,
      totalValue,
      averageValue,
      typeDistribution: this.computeAssetAllocation(assets),
      statusDistribution,
      currencyDistribution,
      topValuedAssets,
      recentlyAddedAssets,
      eligibleAssetsCount,
      eligibleAssetsValue,
      nearMaturityCount,
      nearMaturityValue
    };
  }

  private computeAssetAllocation(assets: CollateralAsset[]): AssetAllocation[] {
    const totalValue = assets.reduce((sum, asset) => sum + asset.marketValue, 0);
    const allocationMap = new Map<string, { count: number; value: number }>();

    assets.forEach(asset => {
      const existing = allocationMap.get(asset.type) || { count: 0, value: 0 };
      allocationMap.set(asset.type, {
        count: existing.count + 1,
        value: existing.value + asset.marketValue
      });
    });

    const allocation: AssetAllocation[] = [];
    allocationMap.forEach((data, type) => {
      allocation.push({
        assetType: type,
        displayName: this.getAssetTypeDisplayName(type),
        value: data.value,
        percentage: totalValue > 0 ? (data.value / totalValue) * 100 : 0,
        count: data.count,
        status: 'active'
      });
    });

    return allocation.sort((a, b) => b.value - a.value);
  }

  private getAssetTypeDisplayName(type: string): string {
    const displayNames: { [key: string]: string } = {
      'CASH': 'Cash',
      'GOVERNMENT_BOND': 'Government Bond',
      'CORPORATE_BOND': 'Corporate Bond',
      'EQUITY': 'Equity',
      'COMMODITY': 'Commodity',
      'REAL_ESTATE': 'Real Estate'
    };
    return displayNames[type] || type;
  }
}