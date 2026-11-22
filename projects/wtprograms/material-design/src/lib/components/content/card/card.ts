import { Component, Directive, input, ViewEncapsulation } from '@angular/core';
import { MdTint } from '../../overlays/tint/tint';
import { MdFocusRing } from '../../overlays/focus-ring/focus-ring';
import { MdRipple } from '../../overlays/ripple/ripple';
import { MdDisabled } from '../../../directives/disabled';
import { MdButtonType } from '../../../directives/button-type';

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
  ],
  selector: 'md-card, a[mdCard], button[mdCard]',
  templateUrl: 'card.html',
  styleUrl: 'card.css',
  encapsulation: ViewEncapsulation.None,
  host: {
    '[attr.force-interactive]': 'forceInteractive() ? "" : null',
  },
})
export class MdCard {
  readonly forceInteractive = input(false);
}

@Directive({
  selector: 'md-card-leading,  md-card-trailing',
})
export class MdCardElement {}
