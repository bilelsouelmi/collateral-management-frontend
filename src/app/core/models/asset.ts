// src/app/core/models/asset.ts

// Interface correspondant EXACTEMENT à AssetResponse.java
export interface CollateralAsset {
  id?: number;
  assetId: string;
  name: string;
  type: AssetType;
  status: AssetStatus;
  marketValue: number;
  currency: string;
  haircut?: number;
  dueDate?: Date;
  isEligible?: boolean;
  createdAt?: Date;
  lastModifiedAt?: Date;
  
  // Portfolio information (from AssetResponse) - IMPORTANT: garde les deux formats
  portfolioId?: number;
  portfolioName?: string;
  portfolio?: {
    id: number;
    name: string;
    type: string;
  };
  
  // Calculated fields (from AssetResponse)
  adjustedValue?: number;
  availableForPledging?: boolean;
  nearMaturity?: boolean;
  daysToMaturity?: number;
  
  // Valuation information (from AssetResponse)
  lastValuationDate?: Date;
  previousValue?: number;
  valueChange?: number;
  valueChangePercentage?: number;
}

// Correspond EXACTEMENT à AssetType.java
export enum AssetType {
  CASH = 'CASH',
  GOVERNMENT_BOND = 'GOVERNMENT_BOND',
  CORPORATE_BOND = 'CORPORATE_BOND',
  EQUITY = 'EQUITY',
  COMMODITY = 'COMMODITY',
  REAL_ESTATE = 'REAL_ESTATE'
}

// Correspond EXACTEMENT à AssetStatus.java
export enum AssetStatus {
  ACTIVE = 'ACTIVE',
  PLEDGED = 'PLEDGED',
  LIQUIDATED = 'LIQUIDATED',
  SUSPENDED = 'SUSPENDED',
  MATURED = 'MATURED'
}

// Correspond EXACTEMENT à CreateAssetRequest.java
export interface CreateAssetRequest {
  assetId: string;
  name: string;
  type: AssetType;
  marketValue: number;
  currency?: string;
  haircut?: number;
  dueDate?: string;  // ← Changed from Date to string
  isEligible?: boolean;
  portfolioId?: number;
}

// Correspond EXACTEMENT à UpdateAssetRequest.java
export interface UpdateAssetRequest {
  name?: string;
  type?: AssetType;
  marketValue?: number;
  currency?: string;
  haircut?: number;
  dueDate?: string;
  isEligible?: boolean;
  status?: AssetStatus;
  portfolioId?: number;
}

// Correspond EXACTEMENT à AssetSearchRequest.java
export interface AssetSearchCriteria {
  search?: string;
  assetId?: string;
  name?: string;
  type?: AssetType;
  status?: AssetStatus;
  currency?: string;
  minValue?: number;
  maxValue?: number;
  dateFrom?: Date;
  dateTo?: Date;
  portfolioId?: number;
  isEligible?: boolean;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
}

// Correspond à AssetAllocationDto.java
export interface AssetAllocation {
  assetType: string;
  displayName: string;
  value: number;
  percentage: number;
  count: number;
  status: string;
}

// Correspond EXACTEMENT à AssetSummaryResponse.java
export interface AssetSummary {
  totalAssets: number;
  totalValue: number;
  averageValue: number;
  typeDistribution: AssetAllocation[];
  statusDistribution: { [key: string]: number };
  currencyDistribution: { [key: string]: number };
  topValuedAssets: CollateralAsset[];
  recentlyAddedAssets: CollateralAsset[];
  eligibleAssetsCount: number;
  eligibleAssetsValue: number;
  nearMaturityCount: number;
  nearMaturityValue: number;
}

// Correspond à ApiResponse.java
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
  timestamp?: Date;
  path?: string;
  metadata?: any;
}

// IMPORTANT: Export aussi comme type pour éviter les erreurs d'import
export type { ApiResponse as ApiResponseType };

export interface Valuation {
  id?: number;
  value: number;
  currency: string;
  valuationDate: Date;
  collateralAsset?: CollateralAsset;
}

// Labels pour l'affichage
export const AssetTypeLabels: { [key in AssetType]: string } = {
  [AssetType.CASH]: 'Cash',
  [AssetType.GOVERNMENT_BOND]: 'Government Bond',
  [AssetType.CORPORATE_BOND]: 'Corporate Bond',
  [AssetType.EQUITY]: 'Equity',
  [AssetType.COMMODITY]: 'Commodity',
  [AssetType.REAL_ESTATE]: 'Real Estate'
};

export const AssetStatusLabels: { [key in AssetStatus]: string } = {
  [AssetStatus.ACTIVE]: 'Active',
  [AssetStatus.PLEDGED]: 'Pledged',
  [AssetStatus.LIQUIDATED]: 'Liquidated',
  [AssetStatus.SUSPENDED]: 'Suspended',
  [AssetStatus.MATURED]: 'Matured'
};

// Helper functions - correspondent aux méthodes du AssetMapper.java
export function getAdjustedValue(asset: CollateralAsset): number {
  if (!asset.marketValue) return 0;
  const haircut = asset.haircut || 0;
  return asset.marketValue * (1 - haircut);
}

export function isAvailableForPledging(asset: CollateralAsset): boolean {
  return asset.status === AssetStatus.ACTIVE && 
         (asset.isEligible ?? true) &&
         (!asset.dueDate || new Date(asset.dueDate) > new Date());
}

export function isNearMaturity(asset: CollateralAsset, daysThreshold: number = 30): boolean {
  if (!asset.dueDate) return false;
  const dueDate = new Date(asset.dueDate);
  const thresholdDate = new Date();
  thresholdDate.setDate(thresholdDate.getDate() + daysThreshold);
  return dueDate <= thresholdDate;
}

export function getDaysToMaturity(asset: CollateralAsset): number | undefined {
  if (!asset.dueDate) return undefined;
  const dueDate = new Date(asset.dueDate);
  const now = new Date();
  const diffTime = dueDate.getTime() - now.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}