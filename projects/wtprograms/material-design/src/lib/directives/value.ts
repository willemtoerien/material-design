import { Directive, ElementRef, inject, input } from '@angular/core';

/** Associates an arbitrary value with an element, e.g. dropdown options. */
@Directive({
  selector: '[mdValue]',
})
export class MdValue<T> {
  readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  readonly mdValue = input<T>();
}
