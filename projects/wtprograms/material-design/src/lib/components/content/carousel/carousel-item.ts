import { Component, ViewEncapsulation } from '@angular/core';

/** A single visual item inside an `md-carousel`. */
@Component({
  selector: 'md-carousel-item',
  template: '<ng-content />',
  encapsulation: ViewEncapsulation.None,
  host: {
    role: 'listitem',
  },
})
export class MdCarouselItem {}
