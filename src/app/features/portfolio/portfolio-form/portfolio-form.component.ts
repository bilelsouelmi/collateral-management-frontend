import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PortfolioService } from '../../../core/services/portfolio.service';
import { PortfolioType, PortfolioTypeLabels } from '../../../core/models/portfolio';

@Component({
  selector: 'app-portfolio-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './portfolio-form.component.html',
  styleUrls: ['./portfolio-form.component.css']
})
export class PortfolioFormComponent implements OnInit {
  portfolioForm: FormGroup;
  isEditMode = false;
  portfolioId: number | null = null;
  loading = false;
  error: string | null = null;
  submitted = false;

  portfolioTypes = Object.values(PortfolioType);
  portfolioTypeLabels = PortfolioTypeLabels;

  constructor(
    private fb: FormBuilder,
    private portfolioService: PortfolioService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.portfolioForm = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(200)]],
      description: ['', Validators.maxLength(500)],
      type: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id && id !== 'new') {
      this.isEditMode = true;
      this.portfolioId = +id;
      this.loadPortfolio();
    }
  }

  loadPortfolio(): void {
    if (!this.portfolioId) return;

    this.loading = true;
    this.portfolioService.getPortfolio(this.portfolioId).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.portfolioForm.patchValue({
            name: response.data.name,
            description: response.data.description,
            type: response.data.type
          });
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

  onSubmit(): void {
    this.submitted = true;
    this.error = null;

    if (this.portfolioForm.invalid) {
      return;
    }

    this.loading = true;
    const formValue = this.portfolioForm.value;

    const request = this.isEditMode
      ? this.portfolioService.updatePortfolio(this.portfolioId!, formValue)
      : this.portfolioService.createPortfolio(formValue);

    request.subscribe({
      next: (response) => {
        if (response.success) {
          this.router.navigate(['/portfolios']);
        }
        this.loading = false;
      },
      error: (err) => {
        this.error = err.error?.message || `Failed to ${this.isEditMode ? 'update' : 'create'} portfolio`;
        console.error('Error saving portfolio:', err);
        this.loading = false;
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/portfolios']);
  }

  get f() {
    return this.portfolioForm.controls;
  }
}