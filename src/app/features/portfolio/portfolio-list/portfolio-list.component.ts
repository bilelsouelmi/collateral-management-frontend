import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { PortfolioService } from '../../../core/services/portfolio.service';
import { Portfolio, PortfolioType, PortfolioTypeLabels } from '../../../core/models/portfolio';

@Component({
  selector: 'app-portfolio-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './portfolio-list.component.html',
  styleUrls: ['./portfolio-list.component.css']
})
export class PortfolioListComponent implements OnInit {
  portfolios: Portfolio[] = [];
  loading = false;
  error: string | null = null;
  PortfolioTypeLabels = PortfolioTypeLabels;

  constructor(
    private portfolioService: PortfolioService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadPortfolios();
  }

  loadPortfolios(): void {
    this.loading = true;
    this.error = null;

    this.portfolioService.getUserPortfolios().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.portfolios = response.data;
        }
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load portfolios';
        console.error('Error loading portfolios:', err);
        this.loading = false;
      }
    });
  }

  viewPortfolio(portfolioId: number): void {
    this.router.navigate(['/portfolios', portfolioId]);
  }

  editPortfolio(portfolioId: number): void {
    this.router.navigate(['/portfolios', portfolioId, 'edit']);
  }

  deletePortfolio(portfolio: Portfolio): void {
    if (confirm(`Are you sure you want to delete "${portfolio.name}"?`)) {
      this.portfolioService.deletePortfolio(portfolio.id).subscribe({
        next: (response) => {
          if (response.success) {
            this.loadPortfolios();
          }
        },
        error: (err) => {
          this.error = err.error?.message || 'Failed to delete portfolio';
          console.error('Error deleting portfolio:', err);
        }
      });
    }
  }

  createPortfolio(): void {
    this.router.navigate(['/portfolios/new']);
  }

  getTotalValue(): number {
    return this.portfolios.reduce((sum, p) => sum + p.totalValue, 0);
  }

  getTotalMargin(): number {
    return this.portfolios.reduce((sum, p) => sum + p.totalMargin, 0);
  }

  getTotalAssets(): number {
    return this.portfolios.reduce((sum, p) => sum + p.assetCount, 0);
  }
}