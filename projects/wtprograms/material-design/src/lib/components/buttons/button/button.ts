import { Component, ElementRef, inject, ViewEncapsulation } from '@angular/core';
import { MdDisabled } from '../../../directives/disabled';
import { MdSelected } from '../../../directives/selected';
import { MdButtonType } from '../../../directives/button-type';
import { MdTint } from '../../overlays/tint/tint';
import { MdFocusRing } from '../../overlays/focus-ring/focus-ring';
import { MdRipple } from '../../overlays/ripple/ripple';

@Component({
  imports: [MdTint, MdFocusRing, MdRipple],
  hostDirectives: [
    {
      directive: MdDisabled,
      inputs: ['mdDisabled: disabled'],
    },
    {
      directive: MdButtonType,
      inputs: ['mdButtonType: type'],
    },
    {
      directive: MdSelected,
      inputs: ['mdSelected: selected'],
    },
  ],
  selector: 'a[mdButton], button[mdButton]',
  templateUrl: 'button.html',
  styleUrl: 'button.css',
  encapsulation: ViewEncapsulation.None,
})
export class MdButton {
  readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
}
