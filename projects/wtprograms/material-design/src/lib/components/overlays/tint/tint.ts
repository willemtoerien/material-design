import {
  Component,
  computed,
  ElementRef,
  inject,
  input,
  ViewEncapsulation,
} from '@angular/core';
import { isHovered } from '../../../utilities/dom/is-hovered';
import { isFocused } from '../../../utilities/dom/is-focused';

@Component({
  selector: 'md-tint',
  template: '',
  styleUrl: 'tint.css',
  encapsulation: ViewEncapsulation.None,
  host: {
    'aria-hidden': 'true',
    '[attr.hovered]': 'hovered() ? "" : null',
    '[attr.focused]': 'focused() ? "" : null',
  },
})
export class MdTint {
  private readonly _hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  readonly for = input<HTMLElement | undefined>();
  readonly focusVisible = input(true);
  private readonly _target = computed(() => this.for() ?? this._hostElement.parentElement);
  readonly hovered = isHovered(this._target);
  readonly focused = isFocused({ target: this._target, focusVisible: this.focusVisible });
}
