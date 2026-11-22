import {
  Component,
  computed,
  ElementRef,
  input,
  model,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { toSignal, toObservable } from '@angular/core/rxjs-interop';
import { FormValueControl } from '@angular/forms/signals';
import { FormsModule } from '@angular/forms';
import { MdField, MdFieldElement, FieldVariant } from '../field/field';
import { MdNumeric } from '../../../directives/numeric';
import { MdBaseControl } from '../base-control';

export type TextFieldType = 'email' | 'tel' | 'url' | 'text' | 'search' | 'number' | 'textarea';

@Component({
  selector: 'md-text-field',
  templateUrl: 'text-field.html',
  styleUrl: 'text-field.css',
  encapsulation: ViewEncapsulation.None,
  imports: [MdField, MdFieldElement, FormsModule, MdNumeric],
  host: {
    '[attr.disabled]': 'disabled() ? "" : null',
  },
})
export class MdTextField extends MdBaseControl implements FormValueControl<string | undefined> {
  readonly variant = input<FieldVariant>('filled');
  readonly label = input<string>();
  readonly supportingText = input<string>();
  readonly value = model<string>();
  readonly type = input<TextFieldType>('text');
  readonly counter = input(false);
  readonly placeholder = input<string>();
  readonly autocomplete = input<string>();
  readonly maxLength = input<number>();
  readonly password = input(false);
  readonly mdMin = input<number>();
  readonly mdMax = input<number>();
  readonly step = input(1);
  readonly allowEmpty = input(true);

  readonly inputElement = viewChild<ElementRef<HTMLInputElement | HTMLTextAreaElement>>('input');

  private readonly _focused = toSignal(toObservable(this.inputElement).pipe(this.mapfocused()), {
    initialValue: false,
  });

  readonly populated = computed(() => this._focused() || !!this.value());

  readonly counterText = computed(() => {
    const counter = this.counter();
    if (!counter) return undefined;
    const value = this.value();
    const maxLength = this.maxLength();
    if (!maxLength) return `${value?.length ?? 0}`;
    return `${value?.length ?? 0} / ${maxLength}`;
  });
}
