import { Component, Directive, ViewEncapsulation } from '@angular/core';
import { MdTint } from '../../overlays/tint/tint';
import { MdRipple } from '../../overlays/ripple/ripple';
import { MdFocusRing } from '../../overlays/focus-ring/focus-ring';
import { MdDisabled } from '../../../directives/disabled';
import { MdButtonType } from '../../../directives/button-type';
import { MdSelected } from '../../../directives/selected';
import { MdIcon } from '../../content/icon/icon';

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
  selector: 'a[mdFab], button[mdFab]',
  templateUrl: 'fab.html',
  styleUrl: 'fab.css',
  encapsulation: ViewEncapsulation.None,
})
export class MdFab {}

@Directive({
  selector: '[mdFabIcon]',
})
export class FabElement {}
