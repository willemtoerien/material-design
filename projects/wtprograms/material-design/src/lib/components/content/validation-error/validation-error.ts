import { Component, computed, inject, input } from '@angular/core';
import { ValidationError } from '@angular/forms/signals';
import { TRANSLATIONS, ValidationTranslations } from '../../../configuration/translations';

export type ErrorParams = ValidationError & Record<string, unknown>;

@Component({
  selector: 'md-validation-error',
  template: `{{ message() }}`,
  host: {
    role: 'alert',
    'aria-live': 'polite',
  },
})
export class MdValidationError {
  readonly error = input<ValidationError>();
  private readonly _translations = inject(TRANSLATIONS);

  readonly message = computed(() => {
    const error = this.error();
    if (!error) return undefined;
    let kind = error.kind as keyof ValidationTranslations;
    const handler = this._translations.validation[kind];
    if (handler) return handler(error as ErrorParams);
    if (error.message) return error.message;
    return error.kind;
  });
}
