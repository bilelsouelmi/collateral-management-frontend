// src/app/core/services/portfolio.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response';
import { 
  Portfolio, 
  CreatePortfolioRequest, 
  UpdatePortfolioRequest,
  PortfolioStats 
} from '../models/portfolio';

@Injectable({
  providedIn: 'root'
})
export class PortfolioService {
  private apiUrl = `${environment.apiUrl}${environment.endpoints.portfolios}`;

  constructor(private http: HttpClient) {}

  /**
   * Get all portfolios for the current user
   */
  getUserPortfolios(): Observable<ApiResponse<Portfolio[]>> {
    return this.http.get<ApiResponse<Portfolio[]>>(this.apiUrl);
  }

  /**
   * Alias for getUserPortfolios - for backward compatibility
   */
  getAllPortfolios(): Observable<ApiResponse<Portfolio[]>> {
    return this.getUserPortfolios();
  }

  /**
   * Get a specific portfolio by ID
   */
  getPortfolio(portfolioId: number): Observable<ApiResponse<Portfolio>> {
    return this.http.get<ApiResponse<Portfolio>>(`${this.apiUrl}/${portfolioId}`);
  }

  /**
   * Create a new portfolio
   */
  createPortfolio(request: CreatePortfolioRequest): Observable<ApiResponse<Portfolio>> {
    return this.http.post<ApiResponse<Portfolio>>(this.apiUrl, request);
  }

  /**
   * Update an existing portfolio
   */
  updatePortfolio(portfolioId: number, request: UpdatePortfolioRequest): Observable<ApiResponse<Portfolio>> {
    return this.http.put<ApiResponse<Portfolio>>(`${this.apiUrl}/${portfolioId}`, request);
  }

  /**
   * Delete a portfolio
   */
  deletePortfolio(portfolioId: number): Observable<ApiResponse<string>> {
    return this.http.delete<ApiResponse<string>>(`${this.apiUrl}/${portfolioId}`);
  }

  /**
   * Add an asset to a portfolio
   */
  addAssetToPortfolio(portfolioId: number, assetId: number): Observable<ApiResponse<Portfolio>> {
    return this.http.post<ApiResponse<Portfolio>>(`${this.apiUrl}/${portfolioId}/assets/${assetId}`, {});
  }

  /**
   * Remove an asset from a portfolio
   */
  removeAssetFromPortfolio(portfolioId: number, assetId: number): Observable<ApiResponse<Portfolio>> {
    return this.http.delete<ApiResponse<Portfolio>>(`${this.apiUrl}/${portfolioId}/assets/${assetId}`);
  }

  /**
   * Get portfolio statistics
   */
  getPortfolioStats(portfolioId: number): Observable<ApiResponse<PortfolioStats>> {
    return this.http.get<ApiResponse<PortfolioStats>>(`${this.apiUrl}/${portfolioId}/stats`);
  }

  /**
   * Recalculate portfolio value
   */
  recalculatePortfolioValue(portfolioId: number): Observable<ApiResponse<Portfolio>> {
    return this.http.post<ApiResponse<Portfolio>>(`${this.apiUrl}/${portfolioId}/recalculate`, {});
  }
}