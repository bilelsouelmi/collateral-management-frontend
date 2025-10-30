// src/app/layout/sidebar/sidebar.component.ts
import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, NavigationEnd } from '@angular/router';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDividerModule } from '@angular/material/divider';
import { AuthService } from '../../core/services/auth.service';
import { filter, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';

interface MenuItem {
  label: string;
  icon: string;
  route: string;
  roles?: string[];
  badge?: number;
  badgeType?: 'count' | 'status';
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatListModule,
    MatIconModule,
    MatTooltipModule,
    MatDividerModule
  ],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.css'
})
export class SidebarComponent implements OnInit, OnDestroy {
  @Input() isOpen: boolean = true;
  @Input() isMobile: boolean = false;
  currentRoute = '';
  
  private destroy$ = new Subject<void>();
 
  menuItems: MenuItem[] = [
    {
      label: 'Dashboard',
      icon: 'dashboard',
      route: '/dashboard'
    },
    {
      label: 'Portfolios',
      icon: 'account_balance_wallet',
      route: '/portfolios'
    },
    {
      label: 'Assets',
      icon: 'inventory_2',
      route: '/assets'
    },
    {
      label: 'Risk Management',
      icon: 'analytics',
      route: '/risk',
      roles: ['ADMINISTRATOR', 'RISK_OFFICER', 'MANAGER']
    },
    {
      label: 'Alerts',
      icon: 'notifications',
      route: '/alerts',
      badge: 5,
      badgeType: 'count'
    },
    {
      label: 'Margin Calls',
      icon: 'account_balance',
      route: '/margin-calls'
    },
    {
      label: 'Reports',
      icon: 'assessment',
      route: '/reports',
      roles: ['ADMINISTRATOR', 'RISK_OFFICER', 'MANAGER']
      // Note: Badge will be added when you implement the count endpoint
    }
  ];

  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.currentRoute = this.router.url;
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      takeUntil(this.destroy$)
    ).subscribe((event: NavigationEnd) => {
      this.currentRoute = event.url;
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  isActive(route: string): boolean {
    // Enhanced route matching for sub-routes
    if (route === '/reports') {
      return this.currentRoute.startsWith('/reports');
    }
    if (route === '/portfolios') {
      return this.currentRoute.startsWith('/portfolios');
    }
    if (route === '/assets') {
      return this.currentRoute.startsWith('/assets');
    }
    if (route === '/risk') {
      return this.currentRoute.startsWith('/risk');
    }
    if (route === '/alerts') {
      return this.currentRoute.startsWith('/alerts');
    }
    if (route === '/margin-calls') {
      return this.currentRoute.startsWith('/margin-calls');
    }
    return this.currentRoute.startsWith(route);
  }

  hasAccess(item: MenuItem): boolean {
    if (!item.roles || item.roles.length === 0) {
      return true;
    }
    
    // Check if user has any of the required roles
    return item.roles.some(role => this.authService.hasRole(role));
  }

  getVisibleMenuItems(): MenuItem[] {
    return this.menuItems.filter(item => this.hasAccess(item));
  }

  shouldShowBadge(item: MenuItem): boolean {
    return !!(item.badge && item.badge > 0);
  }

  getBadgeClass(item: MenuItem): string {
    if (item.route === '/reports') {
      return 'badge-reports';
    }
    if (item.route === '/alerts') {
      return 'badge-alerts';
    }
    return 'badge-default';
  }

  getBadgeTooltip(item: MenuItem): string {
    if (item.route === '/reports' && item.badge) {
      return `${item.badge} pending report${item.badge === 1 ? '' : 's'}`;
    }
    if (item.route === '/alerts' && item.badge) {
      return `${item.badge} active alert${item.badge === 1 ? '' : 's'}`;
    }
    return '';
  }
}