import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private readonly API_URL = `${environment.apiUrl}/dashboard`;

  constructor(private http: HttpClient) {}

  getDashboardOverview(): Observable<any> {
    return this.http.get(`${this.API_URL}/overview`);
  }

  getUserDashboard(): Observable<any> {
    return this.http.get(`${this.API_URL}/user`);
  }

  getPortfolioSummary(): Observable<any> {
    return this.http.get(`${this.API_URL}/portfolio-summary`);
  }

  getRiskSummary(): Observable<any> {
    return this.http.get(`${this.API_URL}/risk-summary`);
  }

  getAlertSummary(): Observable<any> {
    return this.http.get(`${this.API_URL}/alert-summary`);
  }
}