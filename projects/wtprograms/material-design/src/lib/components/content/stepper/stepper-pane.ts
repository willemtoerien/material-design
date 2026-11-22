import { Component, ElementRef, inject, input, ViewEncapsulation } from '@angular/core';
import { MdStepperItem } from './stepper-item';

/** Content pane shown when its associated stepper item is selected. */
@Component({
  selector: 'md-stepper-pane',
  template: '<div class="md-stepper-pane--content"><ng-content /></div>',
  encapsulation: ViewEncapsulation.None,
})
export class MdStepperPane {
  /** The stepper item this pane belongs to. */
  readonly item = input.required<MdStepperItem>();
  readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
}
