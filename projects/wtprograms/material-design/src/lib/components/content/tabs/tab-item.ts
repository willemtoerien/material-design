import { Component, ElementRef, inject, viewChild, ViewEncapsulation } from '@angular/core';
import { MdButtonType } from '../../../directives/button-type';
import { MdDisabled } from '../../../directives/disabled';
import { MdSelected } from '../../../directives/selected';
import { MdFocusRing } from '../../overlays/focus-ring/focus-ring';
import { MdRipple } from '../../overlays/ripple/ripple';
import { MdTint } from '../../overlays/tint/tint';

@Component({
  selector: 'a[mdTabItem], button[mdTabItem]',
  templateUrl: 'tab-item.html',
  styleUrl: 'tab-item.css',
  encapsulation: ViewEncapsulation.None,
  imports: [MdTint, MdFocusRing, MdRipple],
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
  host: {
    role: 'tab',
    '[attr.aria-selected]': 'selectedDirective.mdSelected() === true',
  },
})
export class MdTabItem {
  readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  readonly selectedDirective = inject(MdSelected);
  readonly contents = viewChild.required<ElementRef<HTMLDivElement>>('contents');
}
