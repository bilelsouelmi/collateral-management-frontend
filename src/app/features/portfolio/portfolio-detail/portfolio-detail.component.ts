import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router'; // ← Add RouterModule here
import { PortfolioService } from '../../../core/services/portfolio.service';
import { Portfolio, PortfolioStats, PortfolioTypeLabels } from '../../../core/models/portfolio';

@Component({
  selector: 'app-portfolio-detail',
  standalone: true,
  imports: [CommonModule, RouterModule], // ← Add RouterModule here
  templateUrl: './portfolio-detail.component.html',
  styleUrls: ['./portfolio-detail.component.css']
})
export class PortfolioDetailComponent implements OnInit {
  portfolio: Portfolio | null = null;
  portfolioStats: PortfolioStats | null = null;
  loading = false;
  error: string | null = null;
  PortfolioTypeLabels = PortfolioTypeLabels;

  constructor(
    private portfolioService: PortfolioService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadPortfolio(+id);
      this.loadPortfolioStats(+id);
    }
  }

  loadPortfolio(id: number): void {
    this.loading = true;
    this.error = null;

    this.portfolioService.getPortfolio(id).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.portfolio = response.data;
        }
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load portfolio';
        console.error('Error loading portfolio:', err);
        this.loading = false;
      }
    });
  }

  loadPortfolioStats(id: number): void {
    this.portfolioService.getPortfolioStats(id).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.portfolioStats = response.data;
        }
      },
      error: (err) => {
        console.error('Error loading portfolio stats:', err);
      }
    });
  }

  recalculateValue(): void {
    if (!this.portfolio) return;

    this.portfolioService.recalculatePortfolioValue(this.portfolio.id).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.portfolio = response.data;
          this.loadPortfolioStats(this.portfolio.id);
        }
      },
      error: (err) => {
        this.error = 'Failed to recalculate portfolio value';
        console.error('Error recalculating portfolio:', err);
      }
    });
  }

  editPortfolio(): void {
    if (this.portfolio) {
      this.router.navigate(['/portfolios', this.portfolio.id, 'edit']);
    }
  }

  deletePortfolio(): void {
    if (!this.portfolio) return;

    if (confirm(`Are you sure you want to delete "${this.portfolio.name}"?`)) {
      this.portfolioService.deletePortfolio(this.portfolio.id).subscribe({
        next: (response) => {
          if (response.success) {
            this.router.navigate(['/portfolios']);
          }
        },
        error: (err) => {
          this.error = err.error?.message || 'Failed to delete portfolio';
          console.error('Error deleting portfolio:', err);
        }
      });
    }
  }

  goBack(): void {
    this.router.navigate(['/portfolios']);
  }
}