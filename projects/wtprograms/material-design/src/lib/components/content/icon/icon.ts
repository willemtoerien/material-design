import { Component, ViewEncapsulation } from '@angular/core';

@Component({
  selector: 'md-icon',
  template: `<ng-content />`,
  styleUrl: 'icon.css',
  encapsulation: ViewEncapsulation.None,
  host: {
    'aria-hidden': 'true',
  },
})
export class MdIcon {}
