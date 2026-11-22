import { Component, inject, signal, ViewEncapsulation } from '@angular/core';
import { MdButtonType } from '../../../directives/button-type';
import { MdDisabled } from '../../../directives/disabled';
import { MdSelected } from '../../../directives/selected';
import { MdFocusRing } from '../../overlays/focus-ring/focus-ring';
import { MdRipple } from '../../overlays/ripple/ripple';
import { MdTint } from '../../overlays/tint/tint';
import { ElementRef } from '@angular/core';

@Component({
  selector: 'button[mdStepperItem]',
  templateUrl: 'stepper-item.html',
  styleUrl: 'stepper-item.css',
  encapsulation: ViewEncapsulation.None,
  imports: [MdTint, MdRipple, MdFocusRing],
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
})
export class MdStepperItem {
  readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  readonly selectedDirective = inject(MdSelected);
  /** 1-based step number, assigned by the containing stepper. */
  readonly stepIndex = signal(0);
}
