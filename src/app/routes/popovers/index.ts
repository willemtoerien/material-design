import { Routes } from '@angular/router';

export default [
  {
    path: '',
    loadComponent: () => import('./layout/popovers-layout'),
    children: [
      {
        path: 'menu',
        title: 'Menu',
        loadComponent: () => import('./menu/menu-page'),
      },
      {
        path: 'popover',
        title: 'Popover',
        loadComponent: () => import('./popover/popover-page'),
      },
      {
        path: 'tooltip',
        title: 'Tooltip',
        loadComponent: () => import('./tooltip/tooltip-page'),
      },
    ],
  },
] satisfies Routes;
