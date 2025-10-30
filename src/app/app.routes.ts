// src/app/app.routes.ts - UPDATED with Profile & Settings
import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';

export const routes: Routes = [
  // Redirect root to login
  { 
    path: '', 
    redirectTo: '/auth/login', 
    pathMatch: 'full' 
  },
  
  // Authentication routes (public - no layout)
  {
    path: 'auth',
    children: [
      {
        path: 'login',
        loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent)
      },
      {
        path: '',
        redirectTo: 'login',
        pathMatch: 'full'
      }
    ]
  },

  // Protected routes (with MainLayout - navbar + sidebar)
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      // Dashboard
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard/dashboard.component').then(m => m.DashboardComponent)
      },

      // ✅ NEW: Profile
      {
        path: 'profile',
        loadComponent: () => import('./features/profile/profile.component').then(m => m.ProfileComponent)
      },

      // ✅ NEW: Settings
      {
        path: 'settings',
        loadComponent: () => import('./features/settings/settings.component').then(m => m.SettingsComponent)
      },

      // Assets Management
      {
        path: 'assets',
        children: [
          {
            path: '',
            loadComponent: () => import('./features/assets/assets-list/assets-list.component').then(m => m.AssetsListComponent)
          },
          {
            path: 'create',
            loadComponent: () => import('./features/assets/asset-form/asset-form.component').then(m => m.AssetFormComponent)
          },
          {
            path: 'edit/:id',
            loadComponent: () => import('./features/assets/asset-form/asset-form.component').then(m => m.AssetFormComponent)
          },
          {
            path: 'view/:id',
            loadComponent: () => import('./features/assets/asset-detail/asset-detail.component').then(m => m.AssetDetailComponent)
          }
        ]
      },

      // Portfolio Management
      {
        path: 'portfolios',
        children: [
          {
            path: '',
            loadComponent: () => import('./features/portfolio/portfolio-list/portfolio-list.component').then(m => m.PortfolioListComponent)
          },
          {
            path: 'new',
            loadComponent: () => import('./features/portfolio/portfolio-form/portfolio-form.component').then(m => m.PortfolioFormComponent)
          },
          {
            path: ':id',
            loadComponent: () => import('./features/portfolio/portfolio-detail/portfolio-detail.component').then(m => m.PortfolioDetailComponent)
          },
          {
            path: ':id/edit',
            loadComponent: () => import('./features/portfolio/portfolio-form/portfolio-form.component').then(m => m.PortfolioFormComponent)
          }
        ]
      },

      // Risk Management
      {
        path: 'risk',
        children: [
          {
            path: '',
            loadComponent: () => import('./features/risk/risk-overview/risk-overview.component').then(m => m.RiskOverviewComponent)
          },
          {
            path: 'portfolio/:id',
            loadComponent: () => import('./features/risk/portfolio-risk-detail/portfolio-risk-detail.component').then(m => m.PortfolioRiskDetailComponent)
          }
        ]
      },

      // Alerts Management
      {
        path: 'alerts',
        children: [
          {
            path: '',
            loadComponent: () => import('./features/alerts/alerts-list/alerts-list.component').then(m => m.AlertsListComponent)
          },
          {
            path: ':id',
            loadComponent: () => import('./features/alerts/alert-detail/alert-detail.component').then(m => m.AlertDetailComponent)
          }
        ]
      },

      // Margin Calls Management
      {
        path: 'margin-calls',
        children: [
          {
            path: '',
            loadComponent: () => import('./features/margin-calls/margin-call-list/margin-call-list.component').then(m => m.MarginCallListComponent)
          },
          {
            path: ':id',
            loadComponent: () => import('./features/margin-calls/margin-call-detail/margin-call-detail.component').then(m => m.MarginCallDetailComponent)
          }
        ]
      },

      // Reports Management
      {
        path: 'reports',
        children: [
          {
            path: '',
            loadComponent: () => import('./features/reports/reports-list/reports-list.component').then(m => m.ReportsListComponent)
          },
          {
            path: 'generate',
            loadComponent: () => import('./features/reports/report-generate/report-generate.component').then(m => m.ReportGenerateComponent)
          },
          {
            path: 'statistics',
            loadComponent: () => import('./features/reports/reports-statistics/reports-statistics.component').then(m => m.ReportsStatisticsComponent)
          },
          {
            path: ':id',
            loadComponent: () => import('./features/reports/report-detail/report-detail.component').then(m => m.ReportDetailComponent)
          }
        ]
      }
    ]
  },

  // Wildcard route - must be last
  { 
    path: '**', 
    redirectTo: '/auth/login' 
  }
];