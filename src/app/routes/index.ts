import { Routes } from '@angular/router';

export default [
  {
    path: '',
    redirectTo: 'buttons',
    pathMatch: 'full',
  },
  {
    path: 'buttons',
    title: 'Buttons',
    loadChildren: () => import('./buttons'),
  },
  {
    path: 'controls',
    title: 'Controls',
    loadChildren: () => import('./controls'),
  },
  {
    path: 'content',
    title: 'Content',
    loadChildren: () => import('./content'),
  },
  {
    path: 'modals',
    title: 'Modals',
    loadChildren: () => import('./modals'),
  },
  {
    path: 'overlays',
    title: 'Overlays',
    loadChildren: () => import('./overlays'),
  },
  {
    path: 'popovers',
    title: 'Popovers',
    loadChildren: () => import('./popovers'),
  },
  {
    path: 'progress',
    title: 'Progress',
    loadChildren: () => import('./progress'),
  },
] satisfies Routes;
