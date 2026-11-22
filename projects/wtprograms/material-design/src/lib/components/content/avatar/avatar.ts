import { Component, Directive, input, ViewEncapsulation } from '@angular/core';
import { MdTint } from '../../overlays/tint/tint';
import { MdFocusRing } from '../../overlays/focus-ring/focus-ring';
import { MdRipple } from '../../overlays/ripple/ripple';
import { MdDisabled } from '../../../directives/disabled';
import { MdButtonType } from '../../../directives/button-type';
import { MdSelected } from '../../../directives/selected';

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
  selector: 'md-avatar, a[mdAvatar], button[mdAvatar]',
  templateUrl: 'avatar.html',
  styleUrl: 'avatar.css',
  encapsulation: ViewEncapsulation.None,
  host: {
    '[attr.force-interactive]': 'forceInteractive() ? "" : null',
  },
})
export class MdAvatar {
  readonly forceInteractive = input(false);
  readonly src = input<string>();
}
