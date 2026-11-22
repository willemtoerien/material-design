import {
  Component,
  computed,
  contentChildren,
  Directive,
  ElementRef,
  inject,
  input,
  output,
  PLATFORM_ID,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { ValidationError } from '@angular/forms/signals';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { combineLatest, filter, map, startWith, switchMap } from 'rxjs';
import { MdValidationError } from '../../content/validation-error/validation-error';
import { MdTint } from '../../overlays/tint/tint';
import { MdDisabled } from '../../../directives/disabled';
import { query } from '../../../utilities/dom/query';
import { rect$ } from '../../../utilities/dom/rect';
import { pxToRem } from '../../../utilities/dom/px-to-rem';

export type FieldVariant = 'filled' | 'outlined';

@Directive({
  selector: `
    md-field-label, [mdFieldLeading], [mdFieldTrailing], md-field-prefix,
    md-field-suffix, md-field-counter, md-field-supporting-text,
    md-field-control, [mdFieldControl]
  `,
})
export class MdFieldElement {}

@Component({
  selector: 'md-field',
  templateUrl: 'field.html',
  styleUrl: 'field.css',
  encapsulation: ViewEncapsulation.None,
  imports: [MdValidationError, MdTint],
  hostDirectives: [
    {
      directive: MdDisabled,
      inputs: ['mdDisabled: disabled'],
    },
  ],
  host: {
    '[attr.variant]': 'variant()',
    '[attr.error]': 'errorValue() ? "" : null',
    '[attr.required]': 'required() && showRequired() ? "" : null',
    '[style.--field-content-start.rem]': 'contentStart()',
    '[style.--field-label-width.rem]': 'labelWidth()',
  },
})
export class MdField {
  readonly variant = input<FieldVariant>('filled');
  readonly errors = input<readonly ValidationError.WithOptionalFieldTree[]>([]);
  readonly error = input(false);
  readonly selectors = contentChildren(MdFieldElement);
  readonly label = input<string>();
  readonly supportingText = input<string>();
  readonly touched = input(false);
  readonly dirty = input(false);
  readonly required = input(false);
  readonly showRequired = input(false);
  readonly bodyClick = output<Event>();

  private readonly _platformId = inject(PLATFORM_ID);

  readonly body = viewChild.required<ElementRef<HTMLDivElement>>('body');
  readonly content = viewChild.required<ElementRef<HTMLDivElement>>('content');
  private readonly _leading = query(':scope [mdFieldLeading]');
  private readonly _label = query(':scope md-field-label, :scope [mdFieldLabel]');

  private readonly _contentStart$ = combineLatest({
    content: toObservable(this.content),
    leading: toObservable(this._leading).pipe(
      startWith(undefined),
      filter((x) => !!x),
      switchMap((leading) => rect$(leading, this._platformId)),
    ),
  }).pipe(
    map(({ content }) => pxToRem(content?.nativeElement?.offsetLeft ?? 1, this._platformId)),
  );

  readonly contentStart = toSignal(this._contentStart$, { initialValue: 1 });

  readonly labelWidth = toSignal(
    toObservable(this._label).pipe(
      filter((x) => !!x),
      switchMap((label) => rect$(label, this._platformId)),
      map((rect) => pxToRem(rect.width, this._platformId)),
    ),
    { initialValue: 0 },
  );

  readonly errorValue = computed(() => {
    const errors = this.errors();
    const error = this.error();
    return (this.touched() || this.dirty()) && (errors.length || error);
  });

  readonly firstError = computed(() => {
    const errors = this.errors();
    return errors.length ? errors[0] : undefined;
  });
}
