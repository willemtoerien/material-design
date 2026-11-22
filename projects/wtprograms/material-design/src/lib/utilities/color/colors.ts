import { InjectionToken } from '@angular/core';
import { CustomColor, Hct } from '@material/material-color-utilities';

export const DEFAULT_SOURCE_COLOR = new InjectionToken<string>('DEFAULT_SOURCE_COLOR', {
  providedIn: 'root',
  factory: () => '#0b57d0',
});

export const SUCCESS_COLOR = new InjectionToken<CustomColor>('SUCCESS_COLOR', {
  providedIn: 'root',
  factory: () => ({ value: Hct.from(140, 50, 50).toInt(), name: 'success', blend: true }),
});

export const WARNING_COLOR = new InjectionToken<CustomColor>('WARNING_COLOR', {
  providedIn: 'root',
  factory: () => ({ value: Hct.from(50, 50, 50).toInt(), name: 'warning', blend: true }),
});

export const CUSTOM_COLORS = new InjectionToken<CustomColor[]>(
  'CUSTOM_COLORS',
  {
    providedIn: 'root',
    factory: () => [],
  },
);
