// src/app/core/models/risk.ts

export interface RiskOverview {
  totalPortfolios: number;
  highRiskPortfolios: number;
  mediumRiskPortfolios: number;
  lowRiskPortfolios: number;
  totalValueAtRisk: number;
  averageRiskScore: number;
  overallRiskRating: RiskRating;
  portfolioRisks: PortfolioRiskSummary[];
  riskDistribution: RiskDistribution;
  lastUpdated: string;
}

export interface PortfolioRiskSummary {
  portfolioId: number;
  portfolioName: string;
  portfolioType: string;
  totalValue: number;
  riskScore: number;
  riskRating: RiskRating;
  valueAtRisk: number;
  volatility: number;
  beta: number;
  lastCalculated: string;
}

export interface RiskDistribution {
  low: number;
  medium: number;
  high: number;
  critical: number;
}

export interface PortfolioRiskDetail {
  portfolioId: number;
  portfolioName: string;
  portfolioType: string;
  totalValue: number;
  riskScore: number;
  riskRating: RiskRating;
  valueAtRisk: number;
  expectedShortfall: number;
  sharpeRatio: number;
  beta: number;
  volatility: number;
  maxDrawdown: number;
  assetRisks: AssetRisk[];
  riskBreakdown: RiskBreakdown;
  historicalPerformance: HistoricalPerformance[];
  methodology: string;
  lastUpdated: string;
}

export interface AssetRisk {
  assetId: number;
  assetName: string;
  assetType: string;
  currentValue: number;
  percentOfPortfolio: number;
  volatility: number;
  beta: number;
  valueAtRisk: number;
  riskContribution: number;
  riskRating: RiskRating;
}

export interface RiskBreakdown {
  marketRisk: number;
  creditRisk: number;
  liquidityRisk: number;
  concentrationRisk: number;
  operationalRisk: number;
}

export interface HistoricalPerformance {
  date: string;
  value: number;
  riskScore: number;
  volatility: number;
}

export interface StressTestRequest {
  portfolioId: number;
  stressPercentage: number;
}

export interface StressTestResponse {
  portfolioId: number;
  stressPercentage: number;
  stressedValue: number;
}

export type RiskRating = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface RiskMetric {
  id: number;
  value: number;
  calculationDate: string;
  methodology: string;
  createdAt: string;
}