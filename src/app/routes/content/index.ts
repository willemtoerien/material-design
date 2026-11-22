import { Routes } from '@angular/router';

export default [
  {
    path: '',
    loadComponent: () => import('./layout/content-layout'),
    children: [
      {
        path: 'avatar',
        title: 'Avatar',
        loadComponent: () => import('../content/avatar/avatar-page'),
      },
      {
        path: 'badge',
        title: 'Badge',
        loadComponent: () => import('./badge/badge-page'),
      },
      {
        path: 'breadcrumb',
        title: 'Breadcrumb',
        loadComponent: () => import('./breadcrumb/breadcrumb-page'),
      },
      {
        path: 'card',
        title: 'Card',
        loadComponent: () => import('./card/card-page'),
      },
      {
        path: 'carousel',
        title: 'Carousel',
        loadComponent: () => import('./carousel/carousel-page'),
      },
      {
        path: 'chip',
        title: 'Chip',
        loadComponent: () => import('./chip/chip-page'),
      },
      {
        path: 'icon',
        title: 'Icon',
        loadComponent: () => import('./icon/icon-page'),
      },
      {
        path: 'intersection-scroller',
        title: 'Intersection Scroller',
        loadComponent: () => import('./intersection-scroller/intersection-scroller-page'),
      },
      {
        path: 'list',
        title: 'List',
        loadComponent: () => import('./list/list-page'),
      },
      {
        path: 'navigation',
        title: 'Navigation',
        loadComponent: () => import('./navigation/navigation-page'),
      },
      {
        path: 'stepper',
        title: 'Stepper',
        loadComponent: () => import('./stepper/stepper-page'),
      },
      {
        path: 'tabs',
        title: 'Tabs',
        loadComponent: () => import('./tabs/tabs-page'),
      },
    ],
  },
] satisfies Routes;
