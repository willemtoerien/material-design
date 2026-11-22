import {
  Component,
  computed,
  ElementRef,
  inject,
  input,
  ViewEncapsulation,
} from '@angular/core';
import { isFocused } from '../../../utilities/dom/is-focused';

@Component({
  selector: 'md-focus-ring',
  template: '',
  styleUrl: 'focus-ring.css',
  encapsulation: ViewEncapsulation.None,
  host: {
    'aria-hidden': 'true',
    '[attr.focused]': 'focused() ? "" : null',
  },
})
export class MdFocusRing {
  private readonly _hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  readonly for = input<HTMLElement | undefined>();
  readonly focusVisible = input(true);
  private readonly _target = computed(() => this.for() ?? this._hostElement.parentElement);
  readonly focused = isFocused({ target: this._target, focusVisible: this.focusVisible });
}
