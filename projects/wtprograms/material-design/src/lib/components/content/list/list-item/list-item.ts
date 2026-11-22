import {
  Component,
  contentChild,
  Directive,
  effect,
  ElementRef,
  inject,
  ViewEncapsulation,
} from '@angular/core';
import { MdTint } from '../../../overlays/tint/tint';
import { MdRipple } from '../../../overlays/ripple/ripple';
import { MdFocusRing } from '../../../overlays/focus-ring/focus-ring';
import { MdDisabled } from '../../../../directives/disabled';
import { MdSelected } from '../../../../directives/selected';
import { MdButtonType } from '../../../../directives/button-type';
import { MdCheck } from '../../../controls/check/check';
import { dispatchActivationClick } from '../../../../utilities/events/dispatch-activation-click';
import { MdIconButton } from '../../../buttons/icon-button/icon-button';

// Bubbling events that must not escape the check when the item is split.
const CHECK_CONTAINED_EVENTS = [
  'click',
  'pointerdown',
  'pointerup',
  'pointercancel',
  'contextmenu',
];

@Component({
  imports: [MdTint, MdRipple, MdFocusRing],
  hostDirectives: [
    {
      directive: MdDisabled,
      inputs: ['mdDisabled: disabled'],
    },
    {
      directive: MdSelected,
      inputs: ['mdSelected: selected'],
    },
    {
      directive: MdButtonType,
      inputs: ['mdButtonType: type'],
    },
  ],
  selector: 'md-list-item, a[mdListItem], button[mdListItem]',
  templateUrl: 'list-item.html',
  styleUrl: 'list-item.css',
  encapsulation: ViewEncapsulation.None,
  host: {
    '(click)': 'click($event)',
  },
})
export class MdListItem {
  readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  readonly check = contentChild(MdCheck);
  private readonly _checkElement = contentChild(MdCheck, { read: ElementRef });
  private readonly _iconButtonElement = contentChild(MdIconButton, { read: ElementRef });

  constructor() {
    effect((onCleanup) => {
      const checkElement = this._checkElement()?.nativeElement as HTMLElement | undefined;
      const iconButtonElement = this._iconButtonElement()?.nativeElement as HTMLElement | undefined;
      const containWhenSplit = (event: Event) => {
        if (this._isInteractive() && this._isSplit()) {
          event.stopPropagation();
        }
      };
      for (const type of CHECK_CONTAINED_EVENTS) {
        checkElement?.addEventListener(type, containWhenSplit);
        iconButtonElement?.addEventListener(type, containWhenSplit);
      }
      onCleanup(() => {
        for (const type of CHECK_CONTAINED_EVENTS) {
          checkElement?.removeEventListener(type, containWhenSplit);
          iconButtonElement?.removeEventListener(type, containWhenSplit);
        }
      });
    });
  }

  click(event: Event) {
    const check = this.check();
    if (!check || !this._isInteractive() || this._isSplit()) {
      return;
    }
    const checkElement = this._checkElement()?.nativeElement as HTMLElement | undefined;
    const iconButtonElement = this._iconButtonElement()?.nativeElement as HTMLElement | undefined;
    if (
      checkElement?.contains(event.target as Node) ||
      iconButtonElement?.contains(event.target as Node)
    ) {
      // Already originated from the check or icon button (e.g. keyboard activation); don't toggle twice.
      return;
    }
    dispatchActivationClick(check.inputElement().nativeElement, false);
  }

  private _isInteractive() {
    return this.hostElement.classList.contains('interactive');
  }

  private _isSplit() {
    return this.hostElement.classList.contains('split');
  }
}

@Directive({
  selector: `
    [mdListItemLeading], [mdListItemTrailing], md-list-item-supporting-text
  `,
})
export class MdListItemElement {}
