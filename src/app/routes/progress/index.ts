import { Routes } from '@angular/router';

export default [
  {
    path: '',
    loadComponent: () => import('./layout/progress-layout'),
    children: [
      {
        path: 'loading-indicator',
        title: 'Loading Indicator',
        loadComponent: () => import('./loading-indicator/loading-indicator-page'),
      },
      {
        path: 'progress-indicator',
        title: 'Progress Indicator',
        loadComponent: () => import('./progress-indicator/progress-indicator-page'),
      }
    ],
  },
] satisfies Routes;
