// File: src/app/core/models/margin-call.ts
// Margin Call interfaces based on backend DTOs and entities

export interface MarginCall {
  id: number;
  requiredMargin: number;
  currentMargin: number;
  shortfall: number;
  dueDate: string;
  status: MarginCallStatus;
  createdAt: string;
  lastModifiedAt?: string;
  portfolio: {
    id: number;
    name: string;
    user: {
      id: number;
      username: string;
      fullName: string;
    };
  };
}

export enum MarginCallStatus {
  PENDING = 'PENDING',
  ACKNOWLEDGED = 'ACKNOWLEDGED',
  RESOLVED = 'RESOLVED',
  OVERDUE = 'OVERDUE'
}

export interface MarginCallOverview {
  id: number;
  portfolioId: number;
  portfolioName: string;
  requiredMargin: number;
  currentMargin: number;
  shortfall: number;
  status: string;
  dueDate: string;
  isOverdue: boolean;
  daysUntilDue: number;
  urgencyLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
}

export interface MarginCallSummary {
  totalMarginCalls: number;
  activeMarginCalls: number;
  overdueMarginCalls: number;
  acknowledgedMarginCalls: number;
  totalShortfall: number;
  averageShortfall: number;
  recentMarginCalls: MarginCallOverview[];
  urgentMarginCalls: UrgentMarginCall[];
}

export interface UrgentMarginCall {
  id: number;
  portfolioName: string;
  shortfall: number;
  dueDate: string;
  hoursUntilDue: number;
  urgencyLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  recommendedAction: string;
}

export interface MarginCalculationResponse {
  portfolioId: number;
  marginRequirement: number;
}

export interface MarginCallFilter {
  status?: MarginCallStatus[];
  portfolioId?: number;
  urgencyLevel?: string[];
  dueDateFrom?: string;
  dueDateTo?: string;
  shortfallMin?: number;
  shortfallMax?: number;
}

export interface MarginCallStats {
  totalCount: number;
  activeCount: number;
  overdueCount: number;
  totalShortfall: number;
  averageShortfall: number;
  statusDistribution: {
    status: MarginCallStatus;
    count: number;
    percentage: number;
  }[];
}

export interface MarginCallAction {
  type: 'acknowledge' | 'resolve' | 'addCollateral' | 'dispute';
  marginCallId: number;
  notes?: string;
  amount?: number;
}

export interface MarginCallTrendData {
  date: string;
  count: number;
  totalShortfall: number;
}