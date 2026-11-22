import { Routes } from '@angular/router';

export default [
  {
    path: '',
    loadComponent: () => import('./layout/buttons-layout'),
    children: [
      {
        path: 'button',
        title: 'Button',
        loadComponent: () => import('./button/button-page'),
      },
      {
        path: 'button-group',
        title: 'Button Group',
        loadComponent: () => import('./button-group/button-group-page'),
      },
      {
        path: 'fab',
        title: 'FAB',
        loadComponent: () => import('./fab/fab-page'),
      },
      {
        path: 'icon-button',
        title: 'Icon Button',
        loadComponent: () => import('./icon-button/icon-button-page'),
      },
      {
        path: 'split-button',
        title: 'Split Button',
        loadComponent: () => import('./split-button/split-button-page'),
      },
    ],
  },
] satisfies Routes;
