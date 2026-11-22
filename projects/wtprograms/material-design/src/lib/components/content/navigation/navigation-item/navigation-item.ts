import { Component, ElementRef, inject, ViewEncapsulation } from '@angular/core';
import { MdTint } from '../../../overlays/tint/tint';
import { MdRipple } from '../../../overlays/ripple/ripple';
import { MdFocusRing } from '../../../overlays/focus-ring/focus-ring';
import { MdSelected } from '../../../../directives/selected';
import { MdButtonType } from '../../../../directives/button-type';
import { MdSheet } from '../../../modals/sheet/sheet';

@Component({
  selector: 'button[mdNavigationItem], a[mdNavigationItem]',
  templateUrl: 'navigation-item.html',
  styleUrl: 'navigation-item.css',
  encapsulation: ViewEncapsulation.None,
  imports: [MdTint, MdRipple, MdFocusRing],
  hostDirectives: [
    {
      directive: MdSelected,
      inputs: ['mdSelected: selected'],
    },
    {
      directive: MdButtonType,
      inputs: ['mdButtonType: type'],
    },
  ],
  host: {
    '(click)': '_click()',
  },
})
export class MdNavigationItem {
  readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly _sheet = inject(MdSheet, { optional: true });

  /** Navigating from within a sheet closes the sheet. */
  protected _click() {
    this._sheet?.close();
  }
}
