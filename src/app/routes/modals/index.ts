import { Routes } from '@angular/router';

export default [
  {
    path: '',
    loadComponent: () => import('./layout/modals-layout'),
    children: [
      {
        path: 'dialog',
        title: 'Dialog',
        loadComponent: () => import('./dialog/dialog-page'),
      },
      {
        path: 'sheet',
        title: 'Sheet',
        loadComponent: () => import('./sheet/sheet-page'),
      },
      {
        path: 'snackbar',
        title: 'Snackbar',
        loadComponent: () => import('./snackbar/snackbar-page'),
      },
    ],
  },
] satisfies Routes;
