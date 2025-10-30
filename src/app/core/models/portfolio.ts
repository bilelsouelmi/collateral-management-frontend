export interface Portfolio {
  id: number;
  name: string;
  description?: string;
  type: PortfolioType;
  totalValue: number;
  totalMargin: number;
  createdAt: string;
  lastModifiedAt: string;
  userId: number;
  username: string;
  assetCount: number;
  activeAssetCount: number;
  dailyChange: number;
  dailyChangePercentage: number;
}

export interface CreatePortfolioRequest {
  name: string;
  description?: string;
  type: PortfolioType;
}

export interface UpdatePortfolioRequest {
  name?: string;
  description?: string;
  type?: PortfolioType;
}

export interface PortfolioStats {
  portfolioId: number;
  totalAssets: number;
  totalValue: number;
  totalMargin: number;
  activeAssets: number;
}

export enum PortfolioType {
  EQUITY = 'EQUITY',
  FIXED_INCOME = 'FIXED_INCOME',
  DERIVATIVES = 'DERIVATIVES',
  COMMODITIES = 'COMMODITIES',
  MIXED = 'MIXED'
}

export const PortfolioTypeLabels: Record<PortfolioType, string> = {
  [PortfolioType.EQUITY]: 'Equity Portfolio',
  [PortfolioType.FIXED_INCOME]: 'Fixed Income Portfolio',
  [PortfolioType.DERIVATIVES]: 'Derivatives Portfolio',
  [PortfolioType.COMMODITIES]: 'Commodities Portfolio',
  [PortfolioType.MIXED]: 'Mixed Portfolio'
};