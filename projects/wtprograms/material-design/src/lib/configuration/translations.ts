import { InjectionToken } from '@angular/core';
import { ErrorParams } from '../components/content/validation-error/validation-error';

export type ValidationTranslations = {
  required: (params: ErrorParams) => string;
  email: (params: ErrorParams) => string;
  phone: (params: ErrorParams) => string;
  emailOrPhone: (params: ErrorParams) => string;
  pattern: (params: ErrorParams) => string;
  minLength: (params: ErrorParams) => string;
  maxLength: (params: ErrorParams) => string;
  length: (params: ErrorParams) => string;
  min: (params: ErrorParams) => string;
  max: (params: ErrorParams) => string;
};

export type GeneralTranslations = {
  ok: () => string;
  cancel: () => string;
  reset: () => string;
  close: () => string;
  search: () => string;
  clear: () => string;
  fullscreen: () => string;
  exitFullscreen: () => string;
};

export type Translations = {
  validation: ValidationTranslations;
  general: GeneralTranslations;
};

export const TRANSLATIONS = new InjectionToken<Translations>('TRANSLATIONS', {
  providedIn: 'root',
  factory: () => ({
    validation: {
      required: () => 'This field is required',
      email: () => 'Invalid email address',
      phone: () => 'Invalid phone number',
      emailOrPhone: () => 'Invalid email or phone number',
      pattern: () => 'Invalid format',
      minLength: (params) => `Minimum length is ${params['requiredLength']}`,
      maxLength: (params) => `Maximum length is ${params['requiredLength']}`,
      length: (params) => `Length must be ${params['requiredLength']}`,
      min: (params) => `Minimum value is ${params['min']}`,
      max: (params) => `Maximum value is ${params['max']}`,
    },
    general: {
      ok: () => 'OK',
      cancel: () => 'Cancel',
      reset: () => 'Reset',
      close: () => 'Close',
      search: () => 'Search',
      clear: () => 'Clear',
      fullscreen: () => 'Full screen',
      exitFullscreen: () => 'Exit full screen',
    },
  }),
});
