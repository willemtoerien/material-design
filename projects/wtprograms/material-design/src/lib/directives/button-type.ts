import { Directive, ElementRef, inject, input } from '@angular/core';

@Directive({
  selector: 'mdButtonType',
  host: {
    '[attr.type]': 'hostElement.tagName === "BUTTON" ? mdButtonType() : null',
  },
})
export class MdButtonType  {
  readonly hostElement = inject(ElementRef).nativeElement;
  readonly mdButtonType = input('button');
}
