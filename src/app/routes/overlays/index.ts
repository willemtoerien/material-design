import { Routes } from '@angular/router';

export default [
  {
    path: '',
    loadComponent: () => import('./layout/overlays-layout'),
    children: [
      {
        path: 'focus-ring',
        title: 'Focus Ring',
        loadComponent: () => import('./focus-ring/focus-ring-page'),
      },
      {
        path: 'ripple',
        title: 'Ripple',
        loadComponent: () => import('./ripple/ripple-page'),
      },
      {
        path: 'tint',
        title: 'Tint',
        loadComponent: () => import('./tint/tint-page'),
      },
    ],
  },
] satisfies Routes;
