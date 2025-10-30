// src/environments/environment.development.ts
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080/api',
  tokenKey: 'collateral_auth_token',
  refreshTokenKey: 'collateral_refresh_token',
  authEndpoint: '/auth',
  endpoints: {
    auth: '/auth',
    users: '/users',
    portfolios: '/portfolios',
    assets: '/assets',
    riskMetrics: '/risk-metrics',
    marginCalls: '/margin-calls',
    alerts: '/alerts',
    reports: '/reports',
    analytics: '/analytics',
    dashboard: '/dashboard',
    valuations: '/valuations'
  }
};