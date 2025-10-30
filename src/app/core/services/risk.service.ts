// src/app/core/services/risk.service.ts

import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  RiskOverview,
  PortfolioRiskDetail,
  RiskMetric,
  StressTestRequest,
  StressTestResponse
} from '../models/risk';

@Injectable({
  providedIn: 'root'
})
export class RiskService {
  private apiUrl = `${environment.apiUrl}/risk-metrics`;

  constructor(private http: HttpClient) {}

  /**
   * Get risk overview for current user
   */
  getRiskOverview(): Observable<RiskOverview> {
    return this.http.get<RiskOverview>(`${this.apiUrl}/overview`);
  }

  /**
   * Get detailed risk analysis for a portfolio
   */
  getPortfolioRiskDetail(portfolioId: number): Observable<PortfolioRiskDetail> {
    return this.http.get<PortfolioRiskDetail>(`${this.apiUrl}/portfolio/${portfolioId}/detail`);
  }

  /**
   * Calculate portfolio risk
   */
  calculatePortfolioRisk(portfolioId: number): Observable<RiskMetric> {
    return this.http.post<RiskMetric>(`${this.apiUrl}/calculate/${portfolioId}`, {});
  }

  /**
   * Get latest risk metric for portfolio
   */
  getLatestRiskMetric(portfolioId: number): Observable<RiskMetric> {
    return this.http.get<RiskMetric>(`${this.apiUrl}/latest/${portfolioId}`);
  }

  /**
   * Get risk metrics history
   */
  getRiskMetricsHistory(
    portfolioId: number,
    startDate: string,
    endDate: string
  ): Observable<RiskMetric[]> {
    const params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate);
    
    return this.http.get<RiskMetric[]>(`${this.apiUrl}/history/${portfolioId}`, { params });
  }

  /**
   * Get user risk metrics summary
   */
  getUserRiskMetrics(): Observable<RiskMetric[]> {
    return this.http.get<RiskMetric[]>(`${this.apiUrl}/summary`);
  }

  /**
   * Calculate stress test
   */
  calculateStressTest(portfolioId: number, stressPercentage: number): Observable<StressTestResponse> {
    const params = new HttpParams().set('stressPercentage', stressPercentage.toString());
    return this.http.post<StressTestResponse>(`${this.apiUrl}/stress-test/${portfolioId}`, null, { params });
  }

  /**
   * Check if portfolio needs risk recalculation
   */
  needsRiskRecalculation(portfolioId: number): Observable<boolean> {
    return this.http.get<boolean>(`${this.apiUrl}/check-recalculation/${portfolioId}`);
  }

  /**
   * Perform risk assessment
   */
  performRiskAssessment(portfolioId: number): Observable<string> {
    return this.http.post<string>(`${this.apiUrl}/assessment/${portfolioId}`, {});
  }
}