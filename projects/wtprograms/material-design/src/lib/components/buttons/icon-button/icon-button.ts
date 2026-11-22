import { Component, ViewEncapsulation } from '@angular/core';
import { MdDisabled } from '../../../directives/disabled';
import { MdButtonType } from '../../../directives/button-type';
import { MdSelected } from '../../../directives/selected';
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
  selector: 'a[mdIconButton], button[mdIconButton]',
  templateUrl: 'icon-button.html',
  styleUrl: 'icon-button.css',
  encapsulation: ViewEncapsulation.None,
})
export class MdIconButton {}
