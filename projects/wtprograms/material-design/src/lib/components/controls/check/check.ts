import {
  Component,
  computed,
  contentChildren,
  Directive,
  effect,
  ElementRef,
  inject,
  input,
  model,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { FormCheckboxControl } from '@angular/forms/signals';
import { MdIcon } from '../../content/icon/icon';
import { MdBaseControl } from '../base-control';
import { MdDisabled } from '../../../directives/disabled';
import { MdTint } from '../../overlays/tint/tint';
import { MdFocusRing } from '../../overlays/focus-ring/focus-ring';
import { MdRipple } from '../../overlays/ripple/ripple';

export type MdCheckType = 'checkbox' | 'radio';

@Component({
  imports: [NgTemplateOutlet, MdIcon, MdTint, MdFocusRing, MdRipple],
  selector: 'md-check',
  templateUrl: 'check.html',
  styleUrl: 'check.css',
  encapsulation: ViewEncapsulation.None,
  host: {
    '[attr.disabled]': 'disabledValue() ? "" : null',
    '[attr.state]': '_state()',
    '[attr.error]': 'error() || (invalid() && (touched() || dirty())) ? "" : null',
    '[attr.switch]': 'switch() ? "" : null',
  },
})
export class MdCheck extends MdBaseControl implements FormCheckboxControl {
  readonly switch = input(false);
  readonly checked = model(false);
  readonly radioValue = model<string>();
  readonly indeterminate = model(false);
  readonly type = input<MdCheckType>('checkbox');
  readonly inputValue = input<string>();
  readonly error = input(false);

  private readonly _hostElement = inject(ElementRef).nativeElement;

  private readonly _parentDisabledInput = inject(MdDisabled, { optional: true });
  readonly disabledValue = computed(() => {
    return this._parentDisabledInput ? this._parentDisabledInput.mdDisabled() : this.disabled();
  });

  private readonly _state = computed(() => {
    if (this.indeterminate()) return 'indeterminate';
    return this.checked() ? 'checked' : 'unchecked';
  });

  private readonly _selectors = contentChildren(MdCheckElement);

  private readonly _hasCheckedIcon = computed(
    () =>  this._selectors().filter((x) => x.hasCheckedIcon).length > 0,
  );
  private readonly _hasUncheckedIcon = computed(
    () => this._selectors().filter((x) => x.hasUncheckedIcon).length > 0,
  );
  readonly _hasIndeterminateIcon = computed(
    () => this._selectors().filter((x) => x.hasIndeterminateIcon).length > 0,
  );

  private readonly _iconName = computed(() => {
    const type = this.type();
    const checked = this.checked();
    const indeterminate = this.indeterminate();

    if (type === 'checkbox') {
      if (checked && !indeterminate) return 'check_box';
      if (indeterminate) return 'indeterminate_check_box';
      return 'check_box_outline_blank';
    } else {
      return checked ? 'radio_button_checked' : 'radio_button_unchecked';
    }
  });

  private readonly _shouldShowIcon = computed(() => {
    if (this.switch()) {
      return this._hasCheckedIcon() || this._hasUncheckedIcon();
    }
    return true;
  });

  private readonly _shouldUseCustomIcon = computed(() => {
    const checked = this.checked();
    const indeterminate = this.indeterminate();

    if (indeterminate) return this._hasIndeterminateIcon();
    return checked ? this._hasCheckedIcon() : this._hasUncheckedIcon();
  });

  private readonly _customIconTemplate = computed(() => {
    const checked = this.checked();
    const indeterminate = this.indeterminate();

    if (indeterminate) return 'indeterminate';
    return checked ? 'checked' : 'unchecked';
  });

  private readonly _computedInputValue = computed(() => {
    const type = this.type();
    const inputValue = this.inputValue();
    const checked = this.checked();
    const result = type === 'radio' ? inputValue : checked;
    return result ?? null;
  });

  readonly inputElement = viewChild.required<ElementRef<HTMLInputElement>>('input');

  constructor() {
    super();
    effect(() => {
      if (this.type() !== 'radio') return;
      if (this.checked()) {
        this.radioValue.set(this.inputValue());
      }
    });

    effect(() => {
      if (this.type() !== 'radio') return;
      const radioValue = this.radioValue();
      const inputValue = this.inputValue();
      this.checked.set(radioValue === inputValue);
    });

    effect(() => {
      if (this.type() !== 'checkbox') return;
      const indeterminate = this.indeterminate();
      if (indeterminate) {
        this.checked.set(false);
      }
    });
  }

  onInput(event: Event) {
    const target = event.target as HTMLInputElement;
    this.checked.set(target.checked);
    const type = this.type();

    if (type === 'checkbox') {
      this.indeterminate.set(target.indeterminate);
    } else if (type === 'radio' && target.checked) {
      this.radioValue.set(this.inputValue());
    }
  }
}

@Directive({
  selector: `
    [mdCheckCheckedIcon], [mdCheckUncheckedIcon], [mdCheckIndeterminateIcon]
  `,
})
export class MdCheckElement {
  private readonly _hostElement = inject(ElementRef).nativeElement;

  readonly hasCheckedIcon = this._hostElement.hasAttribute('mdCheckCheckedIcon');
  readonly hasUncheckedIcon = this._hostElement.hasAttribute('mdCheckUncheckedIcon');
  readonly hasIndeterminateIcon = this._hostElement.hasAttribute('mdCheckIndeterminateIcon');
}
