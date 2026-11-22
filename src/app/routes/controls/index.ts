import { Routes } from '@angular/router';

export default [
  {
    path: '',
    loadComponent: () => import('./layout/controls-layout'),
    children: [
      {
        path: 'check',
        title: 'Check',
        loadComponent: () => import('./check/check-page'),
      },
      {
        path: 'date-picker',
        title: 'Date Picker',
        loadComponent: () => import('./date-picker/date-picker-page'),
      },
      {
        path: 'dropdown',
        title: 'Dropdown',
        loadComponent: () => import('./dropdown/dropdown-page'),
      },
      {
        path: 'search',
        title: 'Search',
        loadComponent: () => import('./search/search-page'),
      },
      {
        path: 'slider',
        title: 'Slider',
        loadComponent: () => import('./slider/slider-page'),
      },
      {
        path: 'text-field',
        title: 'Text Field',
        loadComponent: () => import('./text-field/text-field-page'),
      },
      {
        path: 'time-picker',
        title: 'Time Picker',
        loadComponent: () => import('./time-picker/time-picker-page'),
      },
    ],
  },
] satisfies Routes;
