import { computed, Directive, inject, model, Signal } from '@angular/core';
import { outputFromObservable, toObservable } from '@angular/core/rxjs-interop';

@Directive({
  selector: '[mdDisabled]',
  host: {
    '[attr.disabled]': '_isDisabled() ? "" : null',
  },
})
export class MdDisabled {
  private readonly _parent = inject(MdDisabled, {
    optional: true,
    self: false,
    skipSelf: true,
  });

  readonly mdDisabled = model(false);

  private readonly _isDisabled: Signal<boolean> = computed(() => {
    const disabled = this.mdDisabled();
    const parentDisabled = this._parent?._isDisabled();
    if (parentDisabled !== undefined) return parentDisabled || disabled;
    return disabled;
  });

  readonly isDisabledChange = outputFromObservable(toObservable(this._isDisabled));
}
