import { Component, ElementRef, inject, input, ViewEncapsulation } from '@angular/core';
import { MdTint } from '../../overlays/tint/tint';
import { MdRipple } from '../../overlays/ripple/ripple';
import { MdFocusRing } from '../../overlays/focus-ring/focus-ring';
import { MdIcon } from '../icon/icon';
import { MdDisabled } from '../../../directives/disabled';
import { MdSelected } from '../../../directives/selected';
import { MdButtonType } from '../../../directives/button-type';

@Component({
  imports: [MdTint, MdRipple, MdFocusRing, MdIcon],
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
  selector: 'md-chip, button[mdChip], a[mdChip]',
  templateUrl: 'chip.html',
  styleUrl: 'chip.css',
  encapsulation: ViewEncapsulation.None,
  host: {
    '[attr.force-interactive]': 'forceInteractive() ? "" : null',
  },
})
export class MdChip {
  protected readonly _hostElement = inject(ElementRef).nativeElement;
  readonly closable = input(false);
  readonly forceInteractive = input(false);
}
